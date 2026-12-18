-- DENAI API schema v3: plays.reg marks a device row sent while signed in. The weekly board lists devices with no signed-in
-- row this week under a generated nickname (players without an account), next to registered players.
ALTER TABLE plays ADD COLUMN reg INTEGER NOT NULL DEFAULT 0;
