import fs from "node:fs/promises";
import path from "node:path";
import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import {
  isAllowedSyncKey,
  type AuthStore,
  type AuthUser,
  type StoredResetToken,
  type StoredSession,
  type StoredUser,
  type SyncDataMap,
} from "./types";
import { MAX_SAVED_NOTES, normalizeSavedNotes } from "./benefits";

interface FileDbShape {
  users: StoredUser[];
  sessions: StoredSession[];
  resetTokens: StoredResetToken[];
  userData: Record<string, SyncDataMap>;
}

const EMPTY_DB: FileDbShape = {
  users: [],
  sessions: [],
  resetTokens: [],
  userData: {},
};

function mergeArraysUnique(a: unknown, b: unknown, maxLen: number): string[] {
  const listA = Array.isArray(a) ? a.filter((x): x is string => typeof x === "string") : [];
  const listB = Array.isArray(b) ? b.filter((x): x is string => typeof x === "string") : [];
  const merged: string[] = [];
  for (const item of [...listA, ...listB]) {
    if (!merged.includes(item)) merged.push(item);
    if (merged.length >= maxLen) break;
  }
  return merged;
}

function mergeKeyValue(key: string, existing: unknown, incoming: unknown): unknown {
  if (key === "gk_favorites_v1") {
    return mergeArraysUnique(existing, incoming, 50);
  }
  if (key === "gk_recents_v1") {
    return mergeArraysUnique(existing, incoming, 12);
  }
  if (key === "gk_saved_notes_v1") {
    const existingNotes = normalizeSavedNotes(existing);
    const incomingNotes = normalizeSavedNotes(incoming);
    const seen = new Set(existingNotes.map((n) => n.id));
    const merged = [...existingNotes];
    for (const note of incomingNotes) {
      if (seen.has(note.id)) continue;
      seen.add(note.id);
      merged.push(note);
      if (merged.length >= MAX_SAVED_NOTES) break;
    }
    return merged;
  }
  if (existing !== undefined && existing !== null) {
    return existing;
  }
  return incoming;
}

function toPublicUser(u: StoredUser): AuthUser {
  return { id: u.id, email: u.email, name: u.name, createdAt: u.createdAt };
}

class FileAuthStore implements AuthStore {
  readonly mode = "file" as const;
  private readonly dir: string;
  private readonly filePath: string;
  private writeChain: Promise<unknown> = Promise.resolve();

  constructor(dataDir: string) {
    this.dir = dataDir;
    this.filePath = path.join(dataDir, "auth-store.json");
  }

  private async readDb(): Promise<FileDbShape> {
    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<FileDbShape>;
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        resetTokens: Array.isArray(parsed.resetTokens) ? parsed.resetTokens : [],
        userData: parsed.userData && typeof parsed.userData === "object" ? parsed.userData : {},
      };
    } catch {
      return { users: [], sessions: [], resetTokens: [], userData: {} };
    }
  }

  private async writeDb(db: FileDbShape): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true, mode: 0o700 });
    const tmp = `${this.filePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db), { encoding: "utf8", mode: 0o600 });
    await fs.rename(tmp, this.filePath);
  }

  private runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeChain.then(fn, fn);
    this.writeChain = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async createUser(input: {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
  }): Promise<AuthUser> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      if (db.users.some((u) => u.email === input.email)) {
        const err = new Error("EMAIL_EXISTS");
        throw err;
      }
      const user: StoredUser = {
        id: input.id,
        email: input.email,
        name: input.name,
        passwordHash: input.passwordHash,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      await this.writeDb(db);
      return toPublicUser(user);
    });
  }

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const db = await this.readDb();
    return db.users.find((u) => u.email === email) ?? null;
  }

  async findUserById(id: string): Promise<StoredUser | null> {
    const db = await this.readDb();
    return db.users.find((u) => u.id === id) ?? null;
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const user = db.users.find((u) => u.id === userId);
      if (user) {
        user.passwordHash = passwordHash;
        await this.writeDb(db);
      }
    });
  }

  async updateUserProfile(userId: string, name: string): Promise<AuthUser | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      user.name = name;
      await this.writeDb(db);
      return toPublicUser(user);
    });
  }

  async deleteUser(userId: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.users = db.users.filter((u) => u.id !== userId);
      db.sessions = db.sessions.filter((s) => s.userId !== userId);
      db.resetTokens = db.resetTokens.filter((t) => t.userId !== userId);
      delete db.userData[userId];
      await this.writeDb(db);
    });
  }

  async createSession(input: {
    tokenHash: string;
    userId: string;
    expiresAt: string;
  }): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const now = new Date().toISOString();
      db.sessions = db.sessions.filter((s) => s.expiresAt > now);
      db.sessions.push({
        tokenHash: input.tokenHash,
        userId: input.userId,
        expiresAt: input.expiresAt,
        createdAt: now,
      });
      await this.writeDb(db);
    });
  }

  async findValidSessionUser(tokenHash: string, nowIso: string): Promise<AuthUser | null> {
    const db = await this.readDb();
    const session = db.sessions.find((s) => s.tokenHash === tokenHash && s.expiresAt > nowIso);
    if (!session) return null;
    const user = db.users.find((u) => u.id === session.userId);
    return user ? toPublicUser(user) : null;
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
      await this.writeDb(db);
    });
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.sessions = db.sessions.filter((s) => s.userId !== userId);
      await this.writeDb(db);
    });
  }

  async createResetToken(input: {
    tokenHash: string;
    userId: string;
    expiresAt: string;
  }): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const now = new Date().toISOString();
      db.resetTokens = db.resetTokens.filter((t) => t.expiresAt > now && t.usedAt === null);
      db.resetTokens.push({
        tokenHash: input.tokenHash,
        userId: input.userId,
        expiresAt: input.expiresAt,
        usedAt: null,
        createdAt: now,
      });
      await this.writeDb(db);
    });
  }

  async invalidateUserResetTokens(userId: string, nowIso: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      let changed = false;
      for (const token of db.resetTokens) {
        if (token.userId === userId && token.usedAt === null) {
          token.usedAt = nowIso;
          changed = true;
        }
      }
      if (changed) await this.writeDb(db);
    });
  }

  async consumeResetToken(tokenHash: string, nowIso: string): Promise<StoredResetToken | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const record = db.resetTokens.find(
        (t) => t.tokenHash === tokenHash && t.usedAt === null && t.expiresAt > nowIso
      );
      if (!record) return null;
      record.usedAt = nowIso;
      await this.writeDb(db);
      return { ...record };
    });
  }

  async getUserData(userId: string): Promise<SyncDataMap> {
    const db = await this.readDb();
    return { ...(db.userData[userId] ?? EMPTY_DB.userData) };
  }

  async setUserData(userId: string, key: string, value: unknown): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const current = db.userData[userId] ?? {};
      current[key] = value;
      db.userData[userId] = current;
      await this.writeDb(db);
    });
  }

  async deleteUserData(userId: string, key: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const current = db.userData[userId];
      if (!current || !Object.prototype.hasOwnProperty.call(current, key)) return;
      delete current[key];
      db.userData[userId] = current;
      await this.writeDb(db);
    });
  }

  async mergeUserData(userId: string, items: SyncDataMap): Promise<SyncDataMap> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const current = { ...(db.userData[userId] ?? {}) };
      for (const [key, value] of Object.entries(items)) {
        if (!isAllowedSyncKey(key)) continue;
        current[key] = mergeKeyValue(key, current[key], value);
      }
      db.userData[userId] = current;
      await this.writeDb(db);
      return { ...current };
    });
  }
}

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date | string;
}

interface SessionUserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string;
  created_at: Date | string;
}

interface ResetRow extends RowDataPacket {
  token_hash: string;
  user_id: string;
  expires_at: Date | string;
  used_at: Date | string | null;
  created_at: Date | string;
}

interface UserDataRow extends RowDataPacket {
  data_key: string;
  data_value: string;
}

function isoString(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function mysqlDatetime(iso: string): string {
  return new Date(iso).toISOString().slice(0, 19).replace("T", " ");
}

class MysqlAuthStore implements AuthStore {
  readonly mode = "mysql" as const;
  private readonly pool: Pool;
  private schemaReady: Promise<void> | null = null;

  constructor() {
    const port = Number(process.env.MYSQL_PORT || "3306");
    const useSsl = process.env.MYSQL_SSL?.trim().toLowerCase() === "true";
    const host = process.env.MYSQL_HOST?.trim();
    const user = process.env.MYSQL_USER?.trim();
    const database = process.env.MYSQL_DATABASE?.trim();
    this.pool = mysql.createPool({
      host,
      port: Number.isInteger(port) && port > 0 ? port : 3306,
      user,
      password: process.env.MYSQL_PASSWORD,
      database,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 20,
      timezone: "Z",
      ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
    });
  }

  private ensureSchema(): Promise<void> {
    if (!this.schemaReady) {
      this.schemaReady = (async () => {
        await this.pool.execute(`
          CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(36) PRIMARY KEY,
            email VARCHAR(254) NOT NULL UNIQUE,
            name VARCHAR(80) NOT NULL DEFAULT '',
            password_hash VARCHAR(255) NOT NULL,
            created_at DATETIME NOT NULL
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        await this.pool.execute(`
          CREATE TABLE IF NOT EXISTS sessions (
            token_hash CHAR(64) PRIMARY KEY,
            user_id VARCHAR(36) NOT NULL,
            expires_at DATETIME NOT NULL,
            created_at DATETIME NOT NULL,
            INDEX idx_sessions_user (user_id),
            INDEX idx_sessions_exp (expires_at),
            CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        await this.pool.execute(`
          CREATE TABLE IF NOT EXISTS password_reset_tokens (
            token_hash CHAR(64) PRIMARY KEY,
            user_id VARCHAR(36) NOT NULL,
            expires_at DATETIME NOT NULL,
            used_at DATETIME NULL,
            created_at DATETIME NOT NULL,
            INDEX idx_reset_user (user_id),
            CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        await this.pool.execute(`
          CREATE TABLE IF NOT EXISTS user_data (
            user_id VARCHAR(36) NOT NULL,
            data_key VARCHAR(64) NOT NULL,
            data_value MEDIUMTEXT NOT NULL,
            updated_at DATETIME NOT NULL,
            PRIMARY KEY (user_id, data_key),
            CONSTRAINT fk_userdata_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
      })().catch((err) => {
        this.schemaReady = null;
        throw err;
      });
    }
    return this.schemaReady;
  }

  async createUser(input: {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
  }): Promise<AuthUser> {
    await this.ensureSchema();
    const nowIso = new Date().toISOString();
    try {
      await this.pool.execute(
        `INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)`,
        [input.id, input.email, input.name, input.passwordHash, mysqlDatetime(nowIso)]
      );
    } catch (err: unknown) {
      if (err && typeof err === "object" && "code" in err && err.code === "ER_DUP_ENTRY") {
        throw new Error("EMAIL_EXISTS");
      }
      throw err;
    }
    return { id: input.id, email: input.email, name: input.name, createdAt: nowIso };
  }

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    await this.ensureSchema();
    const [rows] = await this.pool.execute<UserRow[]>(
      `SELECT id, email, name, password_hash, created_at FROM users WHERE email = ? LIMIT 1`,
      [email]
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.password_hash,
      createdAt: isoString(row.created_at),
    };
  }

  async findUserById(id: string): Promise<StoredUser | null> {
    await this.ensureSchema();
    const [rows] = await this.pool.execute<UserRow[]>(
      `SELECT id, email, name, password_hash, created_at FROM users WHERE id = ? LIMIT 1`,
      [id]
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.password_hash,
      createdAt: isoString(row.created_at),
    };
  }

  async updateUserProfile(userId: string, name: string): Promise<AuthUser | null> {
    await this.ensureSchema();
    await this.pool.execute(`UPDATE users SET name = ? WHERE id = ?`, [name, userId]);
    const updated = await this.findUserById(userId);
    return updated ? toPublicUser(updated) : null;
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(`UPDATE users SET password_hash = ? WHERE id = ?`, [
      passwordHash,
      userId,
    ]);
  }

  async deleteUser(userId: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(`DELETE FROM users WHERE id = ?`, [userId]);
  }

  async createSession(input: {
    tokenHash: string;
    userId: string;
    expiresAt: string;
  }): Promise<void> {
    await this.ensureSchema();
    const nowDt = mysqlDatetime(new Date().toISOString());
    await this.pool.execute(`DELETE FROM sessions WHERE expires_at <= ?`, [nowDt]);
    await this.pool.execute(
      `INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`,
      [input.tokenHash, input.userId, mysqlDatetime(input.expiresAt), nowDt]
    );
  }

  async findValidSessionUser(tokenHash: string, nowIso: string): Promise<AuthUser | null> {
    await this.ensureSchema();
    const [rows] = await this.pool.execute<SessionUserRow[]>(
      `SELECT u.id, u.email, u.name, u.created_at
       FROM sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?
       LIMIT 1`,
      [tokenHash, mysqlDatetime(nowIso)]
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      createdAt: isoString(row.created_at),
    };
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(`DELETE FROM sessions WHERE token_hash = ?`, [tokenHash]);
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(`DELETE FROM sessions WHERE user_id = ?`, [userId]);
  }

  async createResetToken(input: {
    tokenHash: string;
    userId: string;
    expiresAt: string;
  }): Promise<void> {
    await this.ensureSchema();
    const nowDt = mysqlDatetime(new Date().toISOString());
    await this.pool.execute(
      `DELETE FROM password_reset_tokens WHERE expires_at <= ? OR used_at IS NOT NULL`,
      [nowDt]
    );
    await this.pool.execute(
      `INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, used_at, created_at)
       VALUES (?, ?, ?, NULL, ?)`,
      [input.tokenHash, input.userId, mysqlDatetime(input.expiresAt), nowDt]
    );
  }

  async invalidateUserResetTokens(userId: string, nowIso: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(
      `UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL`,
      [mysqlDatetime(nowIso), userId]
    );
  }

  async consumeResetToken(tokenHash: string, nowIso: string): Promise<StoredResetToken | null> {
    await this.ensureSchema();
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      const nowDt = mysqlDatetime(nowIso);
      const [rows] = await conn.execute<ResetRow[]>(
        `SELECT token_hash, user_id, expires_at, used_at, created_at
         FROM password_reset_tokens
         WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?
         LIMIT 1 FOR UPDATE`,
        [tokenHash, nowDt]
      );
      const row = rows[0];
      if (!row) {
        await conn.rollback();
        return null;
      }
      await conn.execute(`UPDATE password_reset_tokens SET used_at = ? WHERE token_hash = ?`, [
        nowDt,
        tokenHash,
      ]);
      await conn.commit();
      return {
        tokenHash: row.token_hash,
        userId: row.user_id,
        expiresAt: isoString(row.expires_at),
        usedAt: nowIso,
        createdAt: isoString(row.created_at),
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async getUserData(userId: string): Promise<SyncDataMap> {
    await this.ensureSchema();
    const [rows] = await this.pool.execute<UserDataRow[]>(
      `SELECT data_key, data_value FROM user_data WHERE user_id = ?`,
      [userId]
    );
    const map: SyncDataMap = {};
    for (const row of rows) {
      if (!isAllowedSyncKey(row.data_key)) continue;
      try {
        map[row.data_key] = JSON.parse(row.data_value);
      } catch {
        // ignore corrupted entries
      }
    }
    return map;
  }

  async setUserData(userId: string, key: string, value: unknown): Promise<void> {
    await this.ensureSchema();
    const nowDt = mysqlDatetime(new Date().toISOString());
    await this.pool.execute(
      `INSERT INTO user_data (user_id, data_key, data_value, updated_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE data_value = VALUES(data_value), updated_at = VALUES(updated_at)`,
      [userId, key, JSON.stringify(value), nowDt]
    );
  }

  async deleteUserData(userId: string, key: string): Promise<void> {
    await this.ensureSchema();
    await this.pool.execute(`DELETE FROM user_data WHERE user_id = ? AND data_key = ?`, [
      userId,
      key,
    ]);
  }

  async mergeUserData(userId: string, items: SyncDataMap): Promise<SyncDataMap> {
    const existing = await this.getUserData(userId);
    const next: SyncDataMap = { ...existing };
    for (const [key, value] of Object.entries(items)) {
      if (!isAllowedSyncKey(key)) continue;
      const merged = mergeKeyValue(key, existing[key], value);
      next[key] = merged;
      await this.setUserData(userId, key, merged);
    }
    return next;
  }
}

let cachedStore: AuthStore | null = null;
let warnedFileFallback = false;

function hasMysqlConfig(): boolean {
  return Boolean(
    process.env.MYSQL_HOST?.trim() &&
    process.env.MYSQL_DATABASE?.trim() &&
    process.env.MYSQL_USER?.trim() &&
    process.env.MYSQL_PASSWORD !== undefined &&
    process.env.MYSQL_PASSWORD !== ""
  );
}

export function getAuthStore(): AuthStore {
  if (cachedStore) return cachedStore;

  if (hasMysqlConfig()) {
    cachedStore = new MysqlAuthStore();
    return cachedStore;
  }

  const dataDir = process.env.AUTH_DATA_DIR?.trim() || path.join(process.cwd(), ".auth-data");
  if (
    process.env.NODE_ENV === "production" &&
    process.env.AUTH_STORE_MODE !== "file" &&
    !warnedFileFallback
  ) {
    warnedFileFallback = true;
    console.warn(
      "[auth] MYSQL_* env vars not set; using local file store fallback. Configure Hostinger MySQL before public production launch."
    );
  }
  cachedStore = new FileAuthStore(dataDir);
  return cachedStore;
}

export function resetAuthStoreForTests(): void {
  cachedStore = null;
  warnedFileFallback = false;
}
