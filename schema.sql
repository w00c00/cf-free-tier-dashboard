CREATE TABLE IF NOT EXISTS usage_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service TEXT NOT NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL,
  limit_value REAL,
  unit TEXT DEFAULT '',
  checked_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alert_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service TEXT NOT NULL,
  metric TEXT NOT NULL,
  threshold_percent REAL NOT NULL DEFAULT 80,
  enabled INTEGER DEFAULT 1,
  last_alerted_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alert_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rule_id INTEGER,
  service TEXT NOT NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL,
  threshold_percent REAL NOT NULL,
  message TEXT,
  channel TEXT DEFAULT 'both',
  sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_usage_history_service ON usage_history(service, checked_at);
CREATE INDEX IF NOT EXISTS idx_alert_rules_service ON alert_rules(service, metric);
