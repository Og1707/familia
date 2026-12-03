PRAGMA foreign_keys = ON;
CREATE TABLE participants (
 id TEXT PRIMARY KEY, full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 1 AND 160),
 display_name TEXT NOT NULL, photo_key TEXT UNIQUE, access_code_hash TEXT NOT NULL,
 is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE draws (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, year INTEGER NOT NULL CHECK(year BETWEEN 2020 AND 2200),
 minimum_gift_amount INTEGER CHECK(minimum_gift_amount > 0), currency TEXT NOT NULL DEFAULT 'COP' CHECK(currency='COP'),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','active','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, initialized_at TEXT
);
CREATE UNIQUE INDEX one_active_draw ON draws(status) WHERE status='active';
CREATE TABLE assignments (
 id TEXT PRIMARY KEY, draw_id TEXT NOT NULL REFERENCES draws(id), giver_id TEXT NOT NULL REFERENCES participants(id),
 receiver_id TEXT NOT NULL REFERENCES participants(id), assigned_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, revealed_at TEXT,
 UNIQUE(draw_id,giver_id), UNIQUE(draw_id,receiver_id), CHECK(giver_id<>receiver_id)
);
CREATE TABLE sessions (
 id TEXT PRIMARY KEY, participant_id TEXT NOT NULL REFERENCES participants(id), draw_id TEXT NOT NULL REFERENCES draws(id),
 token_hash TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX sessions_expiry ON sessions(expires_at);
CREATE TABLE login_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX limits_expiry ON login_limits(expires_at);
CREATE TABLE photos (participant_id TEXT PRIMARY KEY REFERENCES participants(id), data BLOB NOT NULL CHECK(length(data)<=180000), mime TEXT NOT NULL CHECK(mime='image/webp'));
CREATE TRIGGER participants_insert_frozen BEFORE INSERT ON participants WHEN EXISTS(SELECT 1 FROM draws WHERE status='active') BEGIN SELECT RAISE(ABORT,'participants frozen'); END;
CREATE TRIGGER participants_update_frozen BEFORE UPDATE OF full_name,display_name,is_active ON participants WHEN EXISTS(SELECT 1 FROM draws WHERE status='active') BEGIN SELECT RAISE(ABORT,'participants frozen'); END;
CREATE TRIGGER participants_delete_frozen BEFORE DELETE ON participants WHEN EXISTS(SELECT 1 FROM draws WHERE status='active') BEGIN SELECT RAISE(ABORT,'participants frozen'); END;
CREATE TRIGGER assignments_insert_guard BEFORE INSERT ON assignments BEGIN
 SELECT CASE WHEN (SELECT status FROM draws WHERE id=NEW.draw_id)<>'draft' THEN RAISE(ABORT,'draw immutable') END;
 SELECT CASE WHEN (SELECT is_active FROM participants WHERE id=NEW.giver_id)<>1 OR (SELECT is_active FROM participants WHERE id=NEW.receiver_id)<>1 THEN RAISE(ABORT,'inactive participant') END;
END;
CREATE TRIGGER assignments_update_guard BEFORE UPDATE ON assignments WHEN NEW.id<>OLD.id OR NEW.draw_id<>OLD.draw_id OR NEW.giver_id<>OLD.giver_id OR NEW.receiver_id<>OLD.receiver_id OR NEW.assigned_at<>OLD.assigned_at OR (OLD.revealed_at IS NOT NULL AND NEW.revealed_at IS NOT OLD.revealed_at) BEGIN SELECT RAISE(ABORT,'assignment immutable'); END;
CREATE TRIGGER assignments_delete_guard BEFORE DELETE ON assignments BEGIN SELECT RAISE(ABORT,'assignment immutable'); END;
CREATE TRIGGER draw_activate BEFORE UPDATE OF status ON draws WHEN NEW.status='active' BEGIN
 SELECT CASE WHEN OLD.status<>'draft' OR NEW.minimum_gift_amount IS NULL THEN RAISE(ABORT,'invalid activation') END;
 SELECT CASE WHEN (SELECT count(*) FROM participants WHERE is_active=1)<2 OR (SELECT count(*) FROM assignments WHERE draw_id=NEW.id)<>(SELECT count(*) FROM participants WHERE is_active=1) THEN RAISE(ABORT,'incomplete assignments') END;
END;
CREATE TRIGGER draw_immutable BEFORE UPDATE ON draws WHEN OLD.status<>'draft' AND (NEW.minimum_gift_amount IS NOT OLD.minimum_gift_amount OR NEW.name<>OLD.name OR NEW.year<>OLD.year OR NEW.currency<>OLD.currency OR NEW.initialized_at IS NOT OLD.initialized_at OR NEW.status NOT IN ('active','archived') OR OLD.status='archived') BEGIN SELECT RAISE(ABORT,'draw immutable'); END;
