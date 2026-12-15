CREATE TABLE reactions (
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  reader TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, emoji, reader)
);
CREATE TABLE counts (
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (slug, emoji)
) WITHOUT ROWID;
CREATE TRIGGER reactions_added AFTER INSERT ON reactions BEGIN
  INSERT INTO counts (slug, emoji, n) VALUES (NEW.slug, NEW.emoji, 1)
  ON CONFLICT (slug, emoji) DO UPDATE SET n = n + 1;
END;
CREATE TRIGGER reactions_removed AFTER DELETE ON reactions BEGIN
  UPDATE counts SET n = n - 1 WHERE slug = OLD.slug AND emoji = OLD.emoji;
END;
CREATE TABLE ip_writes (
  day TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, ip_hash)
);
CREATE TABLE salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
