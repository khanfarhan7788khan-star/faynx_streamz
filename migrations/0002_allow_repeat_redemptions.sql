DROP INDEX IF EXISTS idx_redemptions_uid;
DROP INDEX IF EXISTS idx_redemptions_date;

ALTER TABLE redemptions RENAME TO redemptions_v1;
CREATE TABLE redemptions (
  id TEXT PRIMARY KEY,
  code_id TEXT NOT NULL REFERENCES redeem_codes(id),
  uid TEXT NOT NULL,
  redeemed_at INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL,
  entitlement_expires_at INTEGER NOT NULL
);
INSERT INTO redemptions(id,code_id,uid,redeemed_at,duration_ms,entitlement_expires_at)
SELECT id,code_id,uid,redeemed_at,duration_ms,entitlement_expires_at FROM redemptions_v1;
DROP TABLE redemptions_v1;

CREATE INDEX IF NOT EXISTS idx_redemptions_uid ON redemptions(uid, redeemed_at DESC);
CREATE INDEX IF NOT EXISTS idx_redemptions_date ON redemptions(redeemed_at DESC);
