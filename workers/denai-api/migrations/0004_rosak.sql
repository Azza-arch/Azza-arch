-- DENAI API schema v4: anonymous counts and one-question feedback for Planet Rosak (/denai/lombong/).
-- rosak_peranti: one row per device, kept, so "how many have ever opened it" survives the 60-day cleanup. The device is a
-- random id made by the game (no name, contact, account or address). dari = the link tag it first arrived with.
CREATE TABLE IF NOT EXISTS rosak_peranti (device TEXT PRIMARY KEY, hari INTEGER NOT NULL, dari TEXT NOT NULL DEFAULT '', main INTEGER NOT NULL DEFAULT 0);
-- rosak_hari: one row per device per Malaysian day. Rows older than 60 days are deleted by the report.
CREATE TABLE IF NOT EXISTS rosak_hari (
  device TEXT NOT NULL, day INTEGER NOT NULL,
  lihat INTEGER NOT NULL DEFAULT 0, buka INTEGER NOT NULL DEFAULT 0, mula INTEGER NOT NULL DEFAULT 0, ramai INTEGER NOT NULL DEFAULT 0,
  menang INTEGER NOT NULL DEFAULT 0, kalah INTEGER NOT NULL DEFAULT 0, bilik INTEGER NOT NULL DEFAULT 0, kawan INTEGER NOT NULL DEFAULT 0,
  kongsi INTEGER NOT NULL DEFAULT 0, suara INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (device, day)
);
CREATE INDEX IF NOT EXISTS rosak_hari_day ON rosak_hari (day);
-- rosak_suara: the answers. No device id here, so a comment cannot be tied to a player. Also deleted after 60 days.
CREATE TABLE IF NOT EXISTS rosak_suara (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, jawab TEXT NOT NULL DEFAULT '', teks TEXT NOT NULL DEFAULT '');
