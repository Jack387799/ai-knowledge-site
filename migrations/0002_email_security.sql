-- XP Studio AI 4.1 Email Verification & Password Reset Migration (0002)
-- Safe additive migration: preserves all existing user accounts and data

ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;

-- Only Cloudflare-verified admin account(s) are pre-marked verified; revoke any unverified sessions
UPDATE users SET email_verified = 1 WHERE role = 'admin';
UPDATE sessions SET revoked_at = datetime('now') WHERE user_id IN (SELECT id FROM users WHERE email_verified = 0) AND revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS email_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK(purpose IN ('verify_email', 'reset_password')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_tokens_hash ON email_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_email_tokens_user_purpose ON email_tokens(user_id, purpose, created_at DESC);
