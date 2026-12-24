-- The site's own CMS. Content is stored in the exact shape the pages render (see src/content/*).
-- Every table is closed to Supabase's public API: only the site (table owner) reads them.

CREATE TABLE cms_items (
  id          serial PRIMARY KEY,
  kind        text NOT NULL CHECK (kind IN ('project', 'post', 'culture')),
  position    integer NOT NULL DEFAULT 0,
  draft       jsonb NOT NULL,              -- what editors (and Claude) change
  published   jsonb,                       -- what visitors see; null = not on the site
  published_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  text
);
CREATE INDEX cms_items_kind ON cms_items (kind, position);

-- Fixed pages and site settings: one row per page key (settings, home, our-work, …, seo).
CREATE TABLE cms_pages (
  key         text PRIMARY KEY,
  draft       jsonb NOT NULL,
  published   jsonb,
  published_at timestamptz,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  text
);

CREATE TABLE cms_media (
  id          serial PRIMARY KEY,
  key         text NOT NULL UNIQUE,        -- file name in storage; served as /files/<key>
  thumb       text,                        -- small preview for the admin
  mime        text NOT NULL,
  size        bigint,
  width       integer,
  height      integer,
  alt         text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now(),
  created_by  text
);

CREATE TABLE cms_enquiries (
  id          serial PRIMARY KEY,
  data        jsonb NOT NULL,
  status      text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
  notes       text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cms_subscribers (
  id          serial PRIMARY KEY,
  email       text NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Private settings, never sent to visitors (for example who gets enquiry emails).
CREATE TABLE cms_settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL
);

CREATE TABLE cms_admins (
  id              serial PRIMARY KEY,
  email           text NOT NULL UNIQUE,
  name            text NOT NULL DEFAULT '',
  password_hash   text NOT NULL,
  totp_secret     text,                    -- set during setup; login needs a code once enabled
  totp_enabled    boolean NOT NULL DEFAULT false,
  totp_last       bigint,                  -- last accepted time step, so a code works once
  recovery_codes  jsonb NOT NULL DEFAULT '[]',  -- sha256 of unused codes
  failed_logins   integer NOT NULL DEFAULT 0,
  locked_until    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cms_sessions (
  token_hash  text PRIMARY KEY,            -- sha256 of the cookie value
  admin_id    integer NOT NULL REFERENCES cms_admins (id) ON DELETE CASCADE,
  stage       text NOT NULL CHECK (stage IN ('code', 'setup', 'full')),
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cms_activity (
  id          bigserial PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  actor       text NOT NULL,
  action      text NOT NULL,
  target      text NOT NULL DEFAULT '',
  detail      text NOT NULL DEFAULT ''
);
CREATE INDEX cms_activity_at ON cms_activity (at DESC);

DO $$
DECLARE t text; r text;
BEGIN
  FOREACH t IN ARRAY ARRAY['cms_items','cms_pages','cms_media','cms_enquiries','cms_subscribers','cms_settings','cms_admins','cms_sessions','cms_activity'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    FOR r IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
      EXECUTE format('REVOKE ALL ON %I FROM %I', t, r);
    END LOOP;
  END LOOP;
END $$;
