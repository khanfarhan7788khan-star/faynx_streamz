CREATE TABLE IF NOT EXISTS reward_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  offer_enabled INTEGER NOT NULL DEFAULT 1 CHECK (offer_enabled IN (0, 1)),
  reward_duration_hours INTEGER NOT NULL DEFAULT 24 CHECK (reward_duration_hours IN (1, 3, 6, 12, 24)),
  activation_enabled INTEGER NOT NULL DEFAULT 0 CHECK (activation_enabled = 0),
  updated_at INTEGER NOT NULL,
  updated_by TEXT
);
INSERT OR IGNORE INTO reward_settings(id, offer_enabled, reward_duration_hours, activation_enabled, updated_at)
VALUES (1, 1, 24, 0, 0);

CREATE TABLE IF NOT EXISTS reward_attempts (
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'uplcm',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'active', 'expired', 'rejected', 'failed')),
  verification_status TEXT NOT NULL DEFAULT 'unavailable',
  reward_duration_ms INTEGER NOT NULL DEFAULT 0 CHECK (reward_duration_ms BETWEEN 0 AND 86400000),
  created_at INTEGER NOT NULL,
  activated_at INTEGER,
  expires_at INTEGER,
  provider_transaction_id TEXT UNIQUE,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_reward_attempts_uid_created ON reward_attempts(uid, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reward_attempts_status_created ON reward_attempts(status, created_at DESC);
