export async function sendTelegram(token, chatId, message) {
  if (!token || !chatId) return false;
  try {
    const resp = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      }
    );
    const data = await resp.json();
    return data.ok === true;
  } catch (e) {
    console.error('Telegram send failed:', e);
    return false;
  }
}

export async function sendServerChan(sendKey, title, message) {
  if (!sendKey) return false;
  try {
    const resp = await fetch(
      `https://sctapi.ftqq.com/${sendKey}.send`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ title, desp: message }).toString(),
      }
    );
    const data = await resp.json();
    return data.code === 0;
  } catch (e) {
    console.error('ServerChan send failed:', e);
    return false;
  }
}

export async function sendAlert(env, service, metric, value, limitValue, thresholdPercent) {
  const percentage = ((value / limitValue) * 100).toFixed(1);
  const emoji = percentage >= 90 ? '🔴' : percentage >= 70 ? '🟡' : '🟢';

  const message = [
    `${emoji} <b>Cloudflare 免费额度预警</b>`,
    ``,
    `<b>服务:</b> ${service}`,
    `<b>指标:</b> ${metric}`,
    `<b>当前用量:</b> ${value.toFixed(4)} / ${limitValue}`,
    `<b>使用率:</b> ${percentage}%`,
    `<b>预警阈值:</b> ${thresholdPercent}%`,
    ``,
    `⏰ ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`,
  ].join('\n');

  const title = `CF额度预警 - ${metric} (${percentage}%)`;

  const results = { telegram: false, serverchan: false };

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    results.telegram = await sendTelegram(env.TELEGRAM_BOT_TOKEN, env.TELEGRAM_CHAT_ID, message);
  }

  if (env.SERVERCHAN_SEND_KEY) {
    results.serverchan = await sendServerChan(env.SERVERCHAN_SEND_KEY, title, message.replace(/<[^>]+>/g, ''));
  }

  return results;
}
