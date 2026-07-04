-- Social Media Dashboard schema

CREATE TABLE IF NOT EXISTS platforms (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(50) UNIQUE NOT NULL,       -- 'twitter' | 'instagram'
    display_name  VARCHAR(100) NOT NULL,
    color         VARCHAR(20) NOT NULL DEFAULT '#888888'
);

CREATE TABLE IF NOT EXISTS accounts (
    id                 SERIAL PRIMARY KEY,
    platform_id        INTEGER NOT NULL REFERENCES platforms(id) ON DELETE CASCADE,
    username           VARCHAR(255) NOT NULL,
    display_name       VARCHAR(255),
    avatar_url         TEXT,
    external_id        VARCHAR(255),                 -- platform-side user id
    follower_count     INTEGER NOT NULL DEFAULT 0,
    following_count    INTEGER NOT NULL DEFAULT 0,
    is_active          BOOLEAN NOT NULL DEFAULT TRUE,
    last_synced_at     TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (platform_id, username)
);

CREATE TABLE IF NOT EXISTS metrics_daily (
    id                SERIAL PRIMARY KEY,
    account_id        INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    date              DATE NOT NULL,
    followers         INTEGER NOT NULL DEFAULT 0,
    following         INTEGER NOT NULL DEFAULT 0,
    posts_count       INTEGER NOT NULL DEFAULT 0,
    impressions       INTEGER NOT NULL DEFAULT 0,
    reach             INTEGER NOT NULL DEFAULT 0,
    likes             INTEGER NOT NULL DEFAULT 0,
    comments           INTEGER NOT NULL DEFAULT 0,
    shares            INTEGER NOT NULL DEFAULT 0,
    profile_views     INTEGER NOT NULL DEFAULT 0,
    engagement_rate   NUMERIC(6,3) NOT NULL DEFAULT 0, -- percentage
    UNIQUE (account_id, date)
);

CREATE TABLE IF NOT EXISTS posts (
    id                SERIAL PRIMARY KEY,
    account_id        INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    external_id       VARCHAR(255) NOT NULL,
    content           TEXT,
    media_url         TEXT,
    post_type         VARCHAR(30) NOT NULL DEFAULT 'text', -- text | image | video | carousel
    posted_at         TIMESTAMPTZ NOT NULL,
    likes             INTEGER NOT NULL DEFAULT 0,
    comments          INTEGER NOT NULL DEFAULT 0,
    shares            INTEGER NOT NULL DEFAULT 0,
    impressions       INTEGER NOT NULL DEFAULT 0,
    engagement_rate   NUMERIC(6,3) NOT NULL DEFAULT 0,
    UNIQUE (account_id, external_id)
);

CREATE INDEX IF NOT EXISTS idx_metrics_account_date ON metrics_daily(account_id, date);
CREATE INDEX IF NOT EXISTS idx_posts_account_posted ON posts(account_id, posted_at DESC);

INSERT INTO platforms (name, display_name, color) VALUES
    ('twitter', 'Twitter / X', '#1DA1F2'),
    ('instagram', 'Instagram', '#E1306C'),
    ('xquik', 'Xquik Import', '#111827')
ON CONFLICT (name) DO NOTHING;
