import { fetchAllUsage } from './cf-api.js';
import { sendAlert } from './notifications.js';

export async function checkAlerts(env) {
  const usage = await fetchAllUsage(env);
  const rules = await env.DB.prepare('SELECT * FROM alert_rules WHERE enabled = 1').all();

  for (const rule of rules.results) {
    const data = usage[rule.service];
    if (!data || !data.value || !data.limit || data.limit === Infinity) continue;

    const percentage = (data.value / data.limit) * 100;
    if (percentage >= rule.threshold_percent) {
      // Check cooldown: don't alert more than once per hour for same rule
      const lastAlerted = rule.last_alerted_at ? new Date(rule.last_alerted_at) : null;
      const now = new Date();
      if (lastAlerted && (now - lastAlerted) < 60 * 60 * 1000) continue;

      const results = await sendAlert(env, rule.service, rule.metric, data.value, data.limit, rule.threshold_percent);

      // Log and update cooldown
      await env.DB.prepare(
        'INSERT INTO alert_log (rule_id, service, metric, value, threshold_percent, message, channel) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        rule.id, rule.service, rule.metric, data.value, rule.threshold_percent,
        JSON.stringify(results),
        Object.entries(results).filter(([, v]) => v).map(([k]) => k).join('+')
      ).run();

      await env.DB.prepare(
        'UPDATE alert_rules SET last_alerted_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).bind(rule.id).run();
    }
  }
}
