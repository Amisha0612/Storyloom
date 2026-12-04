-- Run once in a new Storyloom Turso database. Safe to repeat.
BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,label TEXT NOT NULL,token_hash TEXT NOT NULL UNIQUE,latest_revision INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS snapshots(account_id TEXT NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,revision));
CREATE TABLE IF NOT EXISTS logins(account_id TEXT PRIMARY KEY REFERENCES accounts(id),username TEXT NOT NULL UNIQUE,salt TEXT NOT NULL,password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,account_id TEXT NOT NULL REFERENCES accounts(id),expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);
CREATE TABLE IF NOT EXISTS pdf_archives(account_id TEXT NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,revision));
CREATE TABLE IF NOT EXISTS pdf_files(account_id TEXT NOT NULL REFERENCES accounts(id),slot TEXT NOT NULL,revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,slot,revision));
CREATE TABLE IF NOT EXISTS signup_invites(code_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS recovery_codes(account_id TEXT PRIMARY KEY REFERENCES accounts(id),code_hash TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS auth_rate_secret(id INTEGER PRIMARY KEY CHECK(id=1),secret TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS auth_rate_limits(scope TEXT NOT NULL,bucket TEXT NOT NULL,count INTEGER NOT NULL,until_ms INTEGER NOT NULL,PRIMARY KEY(scope,bucket));
CREATE INDEX IF NOT EXISTS auth_rate_expiry ON auth_rate_limits(until_ms);
INSERT OR IGNORE INTO auth_rate_secret(id,secret) VALUES(1,lower(hex(randomblob(32))));
COMMIT;
