ALTER TABLE users
  ADD COLUMN password_hash VARCHAR(255) NULL,
  ADD COLUMN password_failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN password_locked_until DATETIME NULL;

ALTER TABLE sessions MODIFY expires_at DATETIME NULL;
