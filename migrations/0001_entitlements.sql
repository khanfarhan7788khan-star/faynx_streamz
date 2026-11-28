CREATE TABLE IF NOT EXISTS redeem_codes (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms > 0),
  starts_at INTEGER,
  redeem_by INTEGER,
  max_redemptions INTEGER NOT NULL DEFAULT 1 CHECK (max_redemptions BETWEEN 1 AND 10000),
  redeemed_count INTEGER NOT NULL DEFAULT 0,
  last_claim_nonce TEXT,
  note TEXT NOT NULL DEFAULT '',
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_redeem_codes_created ON redeem_codes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_redeem_codes_redeem_by ON redeem_codes(redeem_by);

CREATE TABLE IF NOT EXISTS user_entitlements (
  uid TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('active','revoked')),
  starts_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  grant_source TEXT NOT NULL,
  source_id TEXT,
  revoked_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_entitlements_expiry ON user_entitlements(expires_at);

CREATE TABLE IF NOT EXISTS redemptions (
  id TEXT PRIMARY KEY,
  code_id TEXT NOT NULL REFERENCES redeem_codes(id),
  uid TEXT NOT NULL,
  redeemed_at INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL,
  entitlement_expires_at INTEGER NOT NULL,
  UNIQUE(code_id, uid)
);
CREATE INDEX IF NOT EXISTS idx_redemptions_uid ON redemptions(uid, redeemed_at DESC);
CREATE INDEX IF NOT EXISTS idx_redemptions_date ON redemptions(redeemed_at DESC);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_uid TEXT NOT NULL,
  action TEXT NOT NULL,
  target_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
