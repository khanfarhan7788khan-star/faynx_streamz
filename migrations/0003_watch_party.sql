CREATE TABLE IF NOT EXISTS watch_party_rooms (
  code TEXT PRIMARY KEY,
  creator_uid TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (typeof(capacity) = 'integer' AND capacity BETWEEN 2 AND 99),
  access_mode TEXT NOT NULL CHECK (access_mode IN ('room_code', 'invite_link')),
  invite_token_hash TEXT UNIQUE,
  media_type TEXT NOT NULL CHECK (media_type IN ('movie', 'tv')),
  tmdb_id INTEGER NOT NULL CHECK (typeof(tmdb_id) = 'integer' AND tmdb_id > 0),
  season INTEGER,
  episode INTEGER,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  closed_at INTEGER,
  CHECK (
    (access_mode = 'room_code' AND invite_token_hash IS NULL) OR
    (access_mode = 'invite_link' AND invite_token_hash IS NOT NULL)
  ),
  CHECK (
    (media_type = 'movie' AND season IS NULL AND episode IS NULL) OR
    (media_type = 'tv' AND typeof(season) = 'integer' AND season > 0 AND typeof(episode) = 'integer' AND episode > 0)
  )
);
CREATE INDEX IF NOT EXISTS idx_watch_party_rooms_expiry ON watch_party_rooms(expires_at);

CREATE TABLE IF NOT EXISTS watch_party_members (
  room_code TEXT NOT NULL REFERENCES watch_party_rooms(code) ON DELETE CASCADE,
  uid TEXT NOT NULL,
  display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 80),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, uid)
);
CREATE INDEX IF NOT EXISTS idx_watch_party_members_uid ON watch_party_members(uid);

CREATE TABLE IF NOT EXISTS watch_party_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL REFERENCES watch_party_rooms(code) ON DELETE CASCADE,
  uid TEXT NOT NULL,
  display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 80),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 500),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_watch_party_messages_room ON watch_party_messages(room_code, id DESC);
