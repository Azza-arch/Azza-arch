-- DENAI API schema v2: anonymous play counts for the owner's report. One row per device per day; the device is a random
-- id the game makes on first play (no name, contact or account). Rows older than 60 days are deleted by the report.
CREATE TABLE IF NOT EXISTS plays (
  device TEXT NOT NULL, day INTEGER NOT NULL, correct INTEGER NOT NULL DEFAULT 0,
  minute INTEGER NOT NULL DEFAULT 0, minute_n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (device, day)
);
CREATE INDEX IF NOT EXISTS plays_day ON plays (day);
