-- Planet Rosak: how far each device got on each day. tahap 0 = first star lifted, 1 to 5 = that many stars saved.
-- The Worker also runs this statement on first use (src/rosak.js), so nothing has to be done by hand.
CREATE TABLE IF NOT EXISTS rosak_tahap (device TEXT NOT NULL, day INTEGER NOT NULL, tahap INTEGER NOT NULL, PRIMARY KEY (device, day, tahap));
