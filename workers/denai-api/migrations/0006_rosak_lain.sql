-- Planet Rosak: smaller counts per device per day. apa: sambung (went on with a saved mine), cuba (went on after a collapse),
-- runtuh0 to runtuh4 (the mine collapsed with that many stars saved).
-- The Worker also runs this statement on first use (src/rosak.js), so nothing has to be done by hand.
CREATE TABLE IF NOT EXISTS rosak_lain (device TEXT NOT NULL, day INTEGER NOT NULL, apa TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (device, day, apa));
