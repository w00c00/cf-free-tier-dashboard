export function getDashboardHTML() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Cloudflare 免费额度看板</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chartjs-adapter-date-fns@3.0.0/dist/chartjs-adapter-date-fns.bundle.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#0a0a0f;--card:#12121a;--border:#1e1e2e;--text:#e0e0e0;
  --text2:#888;--accent:#f6821f;--green:#10b981;--yellow:#f59e0b;
  --red:#ef4444;--blue:#3b82f6;--purple:#8b5cf6;
}
body{background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;min-height:100vh}
.header{background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);border-bottom:1px solid var(--border);padding:16px 24px;display:flex;align-items:center;justify-content:space-between}
.header h1{font-size:20px;font-weight:600}
.header h1 span{color:var(--accent)}
.header-right{display:flex;gap:12px;align-items:center}
.btn{padding:8px 16px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--text);cursor:pointer;font-size:13px;transition:all .2s}
.btn:hover{border-color:var(--accent);color:var(--accent)}
.btn-primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.btn-primary:hover{opacity:.9}
.btn-sm{padding:4px 10px;font-size:12px}
.container{max-width:1400px;margin:0 auto;padding:20px}
.status-bar{display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.status-item{display:flex;align-items:center;gap:6px;padding:6px 14px;background:var(--card);border:1px solid var(--border);border-radius:20px;font-size:12px}
.status-dot{width:8px;height:8px;border-radius:50%}
.status-dot.ok{background:var(--green)}
.status-dot.warn{background:var(--yellow)}
.status-dot.danger{background:var(--red)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;margin-bottom:24px}
.card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:20px;transition:all .3s}
.card:hover{border-color:var(--accent);transform:translateY(-2px)}
.card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.card-title{font-size:14px;font-weight:600;color:var(--text2)}
.card-badge{font-size:11px;padding:2px 8px;border-radius:10px;background:rgba(246,130,31,.15);color:var(--accent)}
.card-value{font-size:28px;font-weight:700;margin-bottom:4px}
.card-sub{font-size:12px;color:var(--text2);margin-bottom:12px}
.progress-bar{height:6px;background:var(--border);border-radius:3px;overflow:hidden;margin-bottom:8px}
.progress-fill{height:100%;border-radius:3px;transition:width .6s ease}
.progress-fill.ok{background:var(--green)}
.progress-fill.warn{background:var(--yellow)}
.progress-fill.danger{background:var(--red)}
.progress-text{font-size:11px;color:var(--text2);text-align:right}
.section-title{font-size:16px;font-weight:600;margin-bottom:16px;padding-bottom:8px;border-bottom:1px solid var(--border)}
.modal-overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:100;justify-content:center;align-items:center}
.modal-overlay.active{display:flex}
.modal{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:24px;width:480px;max-width:90vw;max-height:80vh;overflow-y:auto}
.modal h3{margin-bottom:16px}
.form-group{margin-bottom:14px}
.form-group label{display:block;font-size:12px;color:var(--text2);margin-bottom:4px}
.form-group input,.form-group select{width:100%;padding:8px 12px;background:var(--bg);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:13px}
.form-group input:focus,.form-group select:focus{outline:none;border-color:var(--accent)}
.modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:13px}
th{text-align:left;padding:10px 12px;border-bottom:1px solid var(--border);color:var(--text2);font-weight:500}
td{padding:10px 12px;border-bottom:1px solid var(--border)}
.empty{text-align:center;padding:40px;color:var(--text2)}
.loading{text-align:center;padding:60px;color:var(--text2)}
.loading::after{content:'';display:inline-block;width:20px;height:20px;border:2px solid var(--border);border-top-color:var(--accent);border-radius:50%;animation:spin .6s linear infinite;margin-left:8px;vertical-align:middle}
@keyframes spin{to{transform:rotate(360deg)}}
.toast{position:fixed;bottom:24px;right:24px;padding:12px 20px;background:var(--green);color:#fff;border-radius:8px;font-size:13px;z-index:200;transform:translateY(100px);opacity:0;transition:all .3s}
.toast.show{transform:translateY(0);opacity:1}
.toast.error{background:var(--red)}
.tabs{display:flex;gap:4px;margin-bottom:20px;border-bottom:1px solid var(--border);padding-bottom:0}
.tab{padding:10px 20px;cursor:pointer;color:var(--text2);border-bottom:2px solid transparent;font-size:13px;transition:all .2s}
.tab.active{color:var(--accent);border-bottom-color:var(--accent)}
.tab:hover{color:var(--text)}
.tab-content{display:none}
.tab-content.active{display:block}
@media(max-width:768px){
  .grid{grid-template-columns:1fr}
  .charts-grid{grid-template-columns:1fr}
  .header{flex-direction:column;gap:12px}
  .container{padding:12px}
}
.charts-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(450px,1fr));gap:16px}
.chart-card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:20px}
.chart-card h4{font-size:13px;font-weight:600;color:var(--text2);margin-bottom:12px}
.chart-card canvas{width:100%!important;height:220px!important}
.trend-select{padding:6px 12px;background:var(--bg);border:1px solid var(--border);border-radius:6px;color:var(--text);font-size:12px}
.trend-select:focus{outline:none;border-color:var(--accent)}
</style>
</head>
<body>
<div class="header">
  <h1>☁️ <span>Cloudflare</span> 免费额度看板</h1>
  <div class="header-right">
    <span id="lastUpdate" style="font-size:12px;color:var(--text2)"></span>
    <button class="btn" onclick="loadUsage()">🔄 刷新</button>
    <button class="btn" onclick="showTab('settings')">⚙️ 设置</button>
  </div>
</div>

<div class="container">
  <div class="status-bar" id="statusBar"></div>

  <div class="tabs">
    <div class="tab active" onclick="showTab('dashboard')">📊 用量概览</div>
    <div class="tab" onclick="showTab('trends')">📈 趋势图表</div>
    <div class="tab" onclick="showTab('alerts')">🔔 预警规则</div>
    <div class="tab" onclick="showTab('logs')">📋 预警日志</div>
    <div class="tab" onclick="showTab('settings')">⚙️ 通知设置</div>
  </div>

  <div class="tab-content active" id="tab-dashboard">
    <div id="usageGrid" class="grid"><div class="loading">加载中</div></div>
  </div>

  <div class="tab-content" id="tab-trends">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px">
      <h3 style="margin:0">用量趋势</h3>
      <div style="display:flex;gap:8px;align-items:center">
        <select id="trendService" class="trend-select" onchange="loadTrendCharts()">
          <option value="all">全部服务</option>
        </select>
        <select id="trendHours" class="trend-select" onchange="loadTrendCharts()">
          <option value="24">最近 24 小时</option>
          <option value="72">最近 3 天</option>
          <option value="168" selected>最近 7 天</option>
          <option value="720">最近 30 天</option>
        </select>
      </div>
    </div>
    <div id="chartsGrid" class="charts-grid"><div class="loading">加载中</div></div>
  </div>

  <div class="tab-content" id="tab-alerts">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <h3 style="margin:0">预警规则</h3>
      <button class="btn btn-primary btn-sm" onclick="showAddAlert()">+ 添加规则</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>服务</th><th>指标</th><th>阈值</th><th>状态</th><th>上次触发</th><th>操作</th></tr></thead>
        <tbody id="alertsTable"><tr><td colspan="6" class="empty">加载中</td></tr></tbody>
      </table>
    </div>
  </div>

  <div class="tab-content" id="tab-logs">
    <h3 style="margin-bottom:16px">预警日志</h3>
    <div class="table-wrap">
      <table>
        <thead><tr><th>时间</th><th>服务</th><th>指标</th><th>用量</th><th>阈值</th><th>渠道</th></tr></thead>
        <tbody id="logsTable"><tr><td colspan="6" class="empty">加载中</td></tr></tbody>
      </table>
    </div>
  </div>

  <div class="tab-content" id="tab-settings">
    <h3 style="margin-bottom:16px">通知设置</h3>
    <div style="max-width:500px">
      <div class="form-group">
        <label>Telegram Bot Token</label>
        <input type="text" id="cfgTelegramToken" placeholder="123456:ABC-DEF...">
      </div>
      <div class="form-group">
        <label>Telegram Chat ID</label>
        <input type="text" id="cfgTelegramChat" placeholder="-1001234567890 或 123456789">
      </div>
      <div class="form-group">
        <label>Server酱 SendKey</label>
        <input type="text" id="cfgServerChan" placeholder="SCT..."
      </div>
      <div class="form-group">
        <label>轮询间隔 (分钟)</label>
        <input type="number" id="cfgInterval" value="30" min="5" max="1440">
      </div>
      <button class="btn btn-primary" onclick="saveConfig()">保存设置</button>
    </div>
  </div>
</div>

<div class="modal-overlay" id="alertModal">
  <div class="modal">
    <h3 id="alertModalTitle">添加预警规则</h3>
    <div class="form-group">
      <label>服务</label>
      <select id="alertService"></select>
    </div>
    <div class="form-group">
      <label>阈值百分比 (%)</label>
      <input type="number" id="alertThreshold" value="80" min="1" max="100">
    </div>
    <div class="form-group">
      <label>启用</label>
      <select id="alertEnabled"><option value="1">是</option><option value="0">否</option></select>
    </div>
    <input type="hidden" id="alertEditId">
    <div class="modal-actions">
      <button class="btn" onclick="closeModal('alertModal')">取消</button>
      <button class="btn btn-primary" onclick="saveAlert()">保存</button>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
let usageData = {};
let alertsData = [];
let charts = {};

const SERVICE_LABELS = {
  workers_requests:'Workers 请求', workers_count:'Workers 数量',
  kv_storage:'KV 存储', kv_namespaces:'KV 命名空间',
  r2_storage:'R2 存储', r2_objects:'R2 对象', r2_buckets:'R2 桶',
  d1_storage:'D1 存储', d1_databases:'D1 数据库',
  pages_projects:'Pages 项目',
  images_variants:'Images 变体',
  ai_requests:'AI 推理请求',
};

function getPercent(val, limit) {
  if (!limit || limit === Infinity || limit === 0) return null;
  return (val / limit) * 100;
}

function getLevel(pct) {
  if (pct === null) return 'ok';
  if (pct >= 90) return 'danger';
  if (pct >= 70) return 'warn';
  return 'ok';
}

function formatValue(val, unit) {
  if (unit === 'GB') return val.toFixed(4) + ' GB';
  if (unit === '次/天' || unit === '次/月') return Math.round(val).toLocaleString();
  return val + ' ' + unit;
}

function showToast(msg, isError) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (isError ? ' error' : '');
  setTimeout(() => t.className = 'toast', 3000);
}

function showTab(name) {
  document.querySelectorAll('.tab').forEach((t, i) => {
    const tabs = ['dashboard','trends','alerts','logs','settings'];
    t.classList.toggle('active', tabs[i] === name);
  });
  document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  if (name === 'trends') loadTrendCharts();
  if (name === 'alerts') loadAlerts();
  if (name === 'logs') loadLogs();
  if (name === 'settings') loadConfig();
}

async function loadUsage() {
  document.getElementById('usageGrid').innerHTML = '<div class="loading">加载中</div>';
  try {
    const resp = await fetch('/api/usage');
    const json = await resp.json();
    if (!json.success) throw new Error(json.error);
    usageData = json.data;
    renderDashboard();
    document.getElementById('lastUpdate').textContent = '更新于 ' + new Date().toLocaleTimeString('zh-CN');
  } catch (e) {
    document.getElementById('usageGrid').innerHTML = '<div class="empty">加载失败: ' + e.message + '</div>';
  }
}

function renderDashboard() {
  const grid = document.getElementById('usageGrid');
  const statusBar = document.getElementById('statusBar');
  let cards = '';
  let statusItems = '';
  let totalWarnings = 0;

  for (const [key, data] of Object.entries(usageData)) {
    const pct = getPercent(data.value, data.limit);
    const level = getLevel(pct);
    if (level === 'warn' || level === 'danger') totalWarnings++;

    cards += '<div class="card">' +
      '<div class="card-header">' +
        '<span class="card-title">' + (data.label || SERVICE_LABELS[key] || key) + '</span>' +
        (data.error ? '<span class="card-badge" style="background:rgba(239,68,68,.15);color:var(--red)">错误</span>' : '') +
      '</div>' +
      '<div class="card-value" style="color:var(--' + (level === 'danger' ? 'red' : level === 'warn' ? 'yellow' : 'green') + ')">' +
        formatValue(data.value, data.unit) +
      '</div>' +
      '<div class="card-sub">限额: ' + (data.limit === Infinity ? '无限制' : formatValue(data.limit, data.unit)) + '</div>' +
      (pct !== null ?
        '<div class="progress-bar"><div class="progress-fill ' + level + '" style="width:' + Math.min(pct, 100) + '%"></div></div>' +
        '<div class="progress-text">' + pct.toFixed(2) + '%</div>'
        : '<div class="progress-bar"><div class="progress-fill ok" style="width:0%"></div></div><div class="progress-text">无限额</div>') +
      '</div>';
  }

  grid.innerHTML = cards || '<div class="empty">暂无数据</div>';

  statusItems = '<div class="status-item"><span class="status-dot ' + (totalWarnings === 0 ? 'ok' : totalWarnings > 2 ? 'danger' : 'warn') + '"></span>' + (totalWarnings === 0 ? '一切正常' : totalWarnings + ' 项预警') + '</div>';
  statusItems += '<div class="status-item"><span class="status-dot ok"></span>' + Object.keys(usageData).length + ' 项监控</div>';
  statusBar.innerHTML = statusItems;
}

async function loadAlerts() {
  try {
    const resp = await fetch('/api/alerts');
    const json = await resp.json();
    alertsData = json.data || [];
    renderAlerts();
  } catch (e) {
    document.getElementById('alertsTable').innerHTML = '<tr><td colspan="6" class="empty">加载失败</td></tr>';
  }
}

function renderAlerts() {
  const tbody = document.getElementById('alertsTable');
  if (alertsData.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">暂无预警规则</td></tr>';
    return;
  }
  tbody.innerHTML = alertsData.map(r =>
    '<tr><td>' + (SERVICE_LABELS[r.service] || r.service) + '</td>' +
    '<td>' + (r.metric || '-') + '</td>' +
    '<td>' + r.threshold_percent + '%</td>' +
    '<td><span style="color:var(' + (r.enabled ? 'green' : 'text2') + ')">' + (r.enabled ? '启用' : '禁用') + '</span></td>' +
    '<td>' + (r.last_alerted_at ? new Date(r.last_alerted_at).toLocaleString('zh-CN') : '从未') + '</td>' +
    '<td><button class="btn btn-sm" onclick="editAlert(' + r.id + ')">编辑</button> ' +
    '<button class="btn btn-sm" onclick="deleteAlert(' + r.id + ')">删除</button></td></tr>'
  ).join('');
}

async function loadLogs() {
  try {
    const resp = await fetch('/api/usage/history');
    const json = await resp.json();
    const tbody = document.getElementById('logsTable');
    const data = json.data || [];
    if (data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty">暂无日志</td></tr>';
      return;
    }
    tbody.innerHTML = data.slice(0, 50).map(r =>
      '<tr><td>' + new Date(r.checked_at).toLocaleString('zh-CN') + '</td>' +
      '<td>' + (SERVICE_LABELS[r.service] || r.service) + '</td>' +
      '<td>' + r.metric + '</td>' +
      '<td>' + formatValue(r.value, r.unit) + '</td>' +
      '<td>' + (r.limit_value || '-') + '</td>' +
      '<td>-</td></tr>'
    ).join('');
  } catch (e) {}
}

function showAddAlert() {
  document.getElementById('alertModalTitle').textContent = '添加预警规则';
  document.getElementById('alertEditId').value = '';
  const sel = document.getElementById('alertService');
  sel.innerHTML = Object.entries(SERVICE_LABELS).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('');
  document.getElementById('alertThreshold').value = 80;
  document.getElementById('alertEnabled').value = '1';
  document.getElementById('alertModal').classList.add('active');
}

function editAlert(id) {
  const r = alertsData.find(a => a.id === id);
  if (!r) return;
  document.getElementById('alertModalTitle').textContent = '编辑预警规则';
  document.getElementById('alertEditId').value = id;
  const sel = document.getElementById('alertService');
  sel.innerHTML = Object.entries(SERVICE_LABELS).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('');
  sel.value = r.service;
  document.getElementById('alertThreshold').value = r.threshold_percent;
  document.getElementById('alertEnabled').value = r.enabled ? '1' : '0';
  document.getElementById('alertModal').classList.add('active');
}

async function saveAlert() {
  const id = document.getElementById('alertEditId').value;
  const body = {
    id: id ? parseInt(id) : undefined,
    service: document.getElementById('alertService').value,
    metric: SERVICE_LABELS[document.getElementById('alertService').value],
    threshold_percent: parseFloat(document.getElementById('alertThreshold').value),
    enabled: document.getElementById('alertEnabled').value === '1',
  };
  await fetch('/api/alerts', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  closeModal('alertModal');
  loadAlerts();
  showToast('规则已保存');
}

async function deleteAlert(id) {
  if (!confirm('确定删除此规则？')) return;
  await fetch('/api/alerts/delete', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id}) });
  loadAlerts();
  showToast('规则已删除');
}

async function loadConfig() {
  try {
    const resp = await fetch('/api/config');
    const json = await resp.json();
    const cfg = json.data || {};
    document.getElementById('cfgTelegramToken').value = cfg.telegramToken || '';
    document.getElementById('cfgTelegramChat').value = cfg.telegramChatId || '';
    document.getElementById('cfgServerChan').value = cfg.serverChanKey || '';
    document.getElementById('cfgInterval').value = cfg.interval || 30;
  } catch (e) {}
}

async function saveConfig() {
  const cfg = {
    telegramToken: document.getElementById('cfgTelegramToken').value,
    telegramChatId: document.getElementById('cfgTelegramChat').value,
    serverChanKey: document.getElementById('cfgServerChan').value,
    interval: parseInt(document.getElementById('cfgInterval').value),
  };
  await fetch('/api/config', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(cfg) });
  showToast('设置已保存');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('active'); });
});

const CHART_COLORS = {
  workers_requests: '#f6821f',
  workers_count: '#f59e0b',
  kv_storage: '#3b82f6',
  kv_namespaces: '#60a5fa',
  r2_storage: '#10b981',
  r2_objects: '#34d399',
  r2_buckets: '#6ee7b7',
  d1_storage: '#8b5cf6',
  d1_databases: '#a78bfa',
  pages_projects: '#ec4899',
  images_variants: '#f472b6',
  ai_requests: '#06b6d4',
};

function getChartColor(key, alpha) {
  const c = CHART_COLORS[key] || '#888';
  if (!alpha) return c;
  const r = parseInt(c.slice(1,3),16), g = parseInt(c.slice(3,5),16), b = parseInt(c.slice(5,7),16);
  return 'rgba('+r+','+g+','+b+','+alpha+')';
}

async function loadTrendCharts() {
  const grid = document.getElementById('chartsGrid');
  grid.innerHTML = '<div class="loading">加载趋势数据</div>';

  const hours = document.getElementById('trendHours').value;
  const service = document.getElementById('trendService').value;

  try {
    const resp = await fetch('/api/usage/history?hours=' + hours + (service !== 'all' ? '&service=' + service : ''));
    const json = await resp.json();
    const rows = json.data || [];

    // Destroy old charts
    Object.values(charts).forEach(c => c.destroy());
    charts = {};

    // Group by service
    const groups = {};
    for (const row of rows) {
      if (!groups[row.service]) groups[row.service] = [];
      groups[row.service].push(row);
    }

    if (Object.keys(groups).length === 0) {
      grid.innerHTML = '<div class="empty">暂无历史数据。请等待定时任务采集数据后查看趋势。</div>';
      return;
    }

    // Populate service selector if not yet
    const sel = document.getElementById('trendService');
    if (sel.options.length <= 1) {
      for (const key of Object.keys(groups)) {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = SERVICE_LABELS[key] || key;
        sel.appendChild(opt);
      }
    }

    let html = '';
    for (const [key, rows] of Object.entries(groups)) {
      const canvasId = 'chart-' + key;
      html += '<div class="chart-card"><h4>' + (SERVICE_LABELS[key] || key) + '</h4><canvas id="' + canvasId + '"></canvas></div>';
    }
    grid.innerHTML = html;

    // Render charts
    for (const [key, data] of Object.entries(groups)) {
      const sorted = data.sort((a, b) => new Date(a.checked_at) - new Date(b.checked_at));
      const labels = sorted.map(r => r.checked_at);
      const values = sorted.map(r => r.value);
      const limits = sorted.filter(r => r.limit_value).map(r => r.limit_value);
      const limitVal = limits.length > 0 ? limits[0] : null;

      const canvas = document.getElementById('chart-' + key);
      if (!canvas) continue;

      const datasets = [
        {
          label: '当前用量',
          data: sorted.map(r => ({ x: r.checked_at, y: r.value })),
          borderColor: getChartColor(key),
          backgroundColor: getChartColor(key, 0.1),
          fill: true,
          tension: 0.3,
          pointRadius: sorted.length > 50 ? 0 : 3,
          pointHoverRadius: 5,
          borderWidth: 2,
        }
      ];

      if (limitVal) {
        datasets.push({
          label: '限额',
          data: sorted.map(r => ({ x: r.checked_at, y: limitVal })),
          borderColor: 'rgba(239,68,68,0.4)',
          borderDash: [6, 4],
          pointRadius: 0,
          borderWidth: 1,
          fill: false,
        });
      }

      charts[key] = new Chart(canvas, {
        type: 'line',
        data: { datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { intersect: false, mode: 'index' },
          plugins: {
            legend: { display: datasets.length > 1, labels: { color: '#888', font: { size: 11 } } },
            tooltip: {
              backgroundColor: '#1a1a2e',
              titleColor: '#e0e0e0',
              bodyColor: '#e0e0e0',
              borderColor: '#1e1e2e',
              borderWidth: 1,
              callbacks: {
                title: function(items) {
                  return new Date(items[0].parsed.x).toLocaleString('zh-CN');
                },
                label: function(item) {
                  return item.dataset.label + ': ' + (typeof item.parsed.y === 'number' ? item.parsed.y.toFixed(4) : item.parsed.y);
                }
              }
            }
          },
          scales: {
            x: {
              type: 'time',
              time: {
                unit: hours <= 24 ? 'hour' : hours <= 168 ? 'day' : 'day',
                displayFormats: { hour: 'HH:mm', day: 'MM-dd' }
              },
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: { color: '#666', font: { size: 10 }, maxTicksLimit: 12 }
            },
            y: {
              beginAtZero: true,
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: {
                color: '#666',
                font: { size: 10 },
                callback: function(v) { return v >= 1000 ? (v/1000).toFixed(1)+'k' : v; }
              }
            }
          }
        }
      });
    }
  } catch (e) {
    grid.innerHTML = '<div class="empty">加载失败: ' + e.message + '</div>';
  }
}

loadUsage();
setInterval(loadUsage, 5 * 60 * 1000);

// Hash routing: #dashboard #trends #alerts #logs #settings
function handleHash() {
  const h = location.hash.slice(1);
  if (h && ['dashboard','trends','alerts','logs','settings'].includes(h)) {
    showTab(h);
  }
}
window.addEventListener('hashchange', handleHash);
handleHash();
</script>
</body>
</html>`;
}
