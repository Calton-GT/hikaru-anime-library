CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 password_hash TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS anime (
 id INTEGER PRIMARY KEY, title TEXT NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS library_entries (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 anime_id INTEGER NOT NULL REFERENCES anime(id),
 status TEXT NOT NULL CHECK(status IN ('watching','completed','planned','on_hold','dropped')),
 favorite INTEGER NOT NULL DEFAULT 0 CHECK(favorite IN (0,1)), updated_at TEXT NOT NULL,
 PRIMARY KEY(user_id,anime_id)
);
CREATE TABLE IF NOT EXISTS reviews (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 anime_id INTEGER NOT NULL REFERENCES anime(id), body TEXT NOT NULL, updated_at TEXT NOT NULL,
 UNIQUE(user_id,anime_id)
);
CREATE TABLE IF NOT EXISTS ratings (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 anime_id INTEGER NOT NULL REFERENCES anime(id), score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
 updated_at TEXT NOT NULL, PRIMARY KEY(user_id,anime_id)
);
CREATE TABLE IF NOT EXISTS collections (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS collection_items (
 collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
 anime_id INTEGER NOT NULL REFERENCES anime(id), added_at TEXT NOT NULL,
 PRIMARY KEY(collection_id,anime_id)
);
CREATE INDEX IF NOT EXISTS library_owner_status ON library_entries(user_id,status);
CREATE INDEX IF NOT EXISTS reviews_owner ON reviews(user_id);
CREATE INDEX IF NOT EXISTS collections_owner ON collections(user_id);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
