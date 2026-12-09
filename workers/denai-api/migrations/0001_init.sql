-- DENAI API schema v1. Personal data kept: the parent's name and one contact (phone or email), for purchases and support.
-- Children are only a generated nickname. Receipts are never stored here (they go straight to the owner's Telegram).
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  token_hash TEXT UNIQUE NOT NULL,      -- SHA-256 of the device token
  recovery_hash TEXT UNIQUE NOT NULL,   -- SHA-256 of the recovery code (shown once)
  parent TEXT NOT NULL,
  contact TEXT NOT NULL,
  nick TEXT NOT NULL,                   -- generated, e.g. "Arnab Biru 42"
  lb INTEGER NOT NULL DEFAULT 1,        -- 1: nickname shown on the weekly board
  created_at INTEGER NOT NULL
);
CREATE TABLE saves (account_id INTEGER PRIMARY KEY, data TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE scores (
  account_id INTEGER NOT NULL, week TEXT NOT NULL, score INTEGER NOT NULL DEFAULT 0,
  minute INTEGER NOT NULL DEFAULT 0, minute_n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (account_id, week)
);
CREATE INDEX scores_week ON scores (week, score DESC);
CREATE TABLE claims (
  code TEXT PRIMARY KEY, account_id INTEGER NOT NULL, item TEXT NOT NULL, amount INTEGER NOT NULL,
  ref TEXT, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL, decided_at INTEGER
);
CREATE INDEX claims_account ON claims (account_id);
CREATE INDEX claims_status ON claims (status, created_at);
CREATE TABLE owned (account_id INTEGER NOT NULL, item TEXT NOT NULL, code TEXT, at INTEGER NOT NULL, PRIMARY KEY (account_id, item));
