DROP TABLE ip_writes;
CREATE TABLE add_limits (
  day TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, ip_hash, slug, emoji)
) WITHOUT ROWID;
