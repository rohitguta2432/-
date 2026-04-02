import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Opens the SQLite database and creates all required tables.
 */
export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync('sanatanapp.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS preferences (
      key   TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id           TEXT PRIMARY KEY,
      content_type TEXT NOT NULL,
      content_id   TEXT NOT NULL,
      created_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS progress (
      content_id   TEXT PRIMARY KEY,
      content_type TEXT NOT NULL,
      position     INTEGER DEFAULT 0,
      total        INTEGER DEFAULT 0,
      updated_at   INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sadhana (
      date       TEXT PRIMARY KEY,
      tasks_json TEXT NOT NULL DEFAULT '[]'
    );
  `);
}

function getDb(): SQLite.SQLiteDatabase {
  if (!db) {
    throw new Error('Database not initialised. Call initDatabase() first.');
  }
  return db;
}

// ---------------------------------------------------------------------------
// Preferences
// ---------------------------------------------------------------------------

export async function getPreference(key: string): Promise<string | null> {
  const row = await getDb().getFirstAsync<{ value: string }>(
    'SELECT value FROM preferences WHERE key = ?',
    key,
  );
  return row?.value ?? null;
}

export async function setPreference(key: string, value: string): Promise<void> {
  await getDb().runAsync(
    'INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)',
    key,
    value,
  );
}

// ---------------------------------------------------------------------------
// Favorites
// ---------------------------------------------------------------------------

export async function addFavorite(
  contentType: string,
  contentId: string,
): Promise<void> {
  const id = `${contentType}:${contentId}`;
  const createdAt = Date.now();
  await getDb().runAsync(
    'INSERT OR IGNORE INTO favorites (id, content_type, content_id, created_at) VALUES (?, ?, ?, ?)',
    id,
    contentType,
    contentId,
    createdAt,
  );
}

export async function removeFavorite(
  contentType: string,
  contentId: string,
): Promise<void> {
  const id = `${contentType}:${contentId}`;
  await getDb().runAsync('DELETE FROM favorites WHERE id = ?', id);
}

export async function isFavorite(
  contentType: string,
  contentId: string,
): Promise<boolean> {
  const id = `${contentType}:${contentId}`;
  const row = await getDb().getFirstAsync<{ id: string }>(
    'SELECT id FROM favorites WHERE id = ?',
    id,
  );
  return row !== null;
}

export interface FavoriteRow {
  id: string;
  content_type: string;
  content_id: string;
  created_at: number;
}

export async function getFavorites(contentType?: string): Promise<FavoriteRow[]> {
  if (contentType !== undefined) {
    return getDb().getAllAsync<FavoriteRow>(
      'SELECT * FROM favorites WHERE content_type = ? ORDER BY created_at DESC',
      contentType,
    );
  }
  return getDb().getAllAsync<FavoriteRow>(
    'SELECT * FROM favorites ORDER BY created_at DESC',
  );
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

export async function saveProgress(
  contentId: string,
  contentType: string,
  position: number,
  total: number,
): Promise<void> {
  const updatedAt = Date.now();
  await getDb().runAsync(
    `INSERT OR REPLACE INTO progress
       (content_id, content_type, position, total, updated_at)
     VALUES (?, ?, ?, ?, ?)`,
    contentId,
    contentType,
    position,
    total,
    updatedAt,
  );
}

export interface ProgressResult {
  position: number;
  total: number;
}

export async function getProgress(
  contentId: string,
): Promise<ProgressResult | null> {
  const row = await getDb().getFirstAsync<{ position: number; total: number }>(
    'SELECT position, total FROM progress WHERE content_id = ?',
    contentId,
  );
  if (!row) return null;
  return { position: row.position, total: row.total };
}

export interface ProgressRow {
  content_id: string;
  content_type: string;
  position: number;
  total: number;
  updated_at: number;
}

export async function getRecentProgress(): Promise<ProgressRow[]> {
  return getDb().getAllAsync<ProgressRow>(
    'SELECT * FROM progress ORDER BY updated_at DESC LIMIT 10',
  );
}

// ---------------------------------------------------------------------------
// Sadhana
// ---------------------------------------------------------------------------

export async function getSadhana(date: string): Promise<string[]> {
  const row = await getDb().getFirstAsync<{ tasks_json: string }>(
    'SELECT tasks_json FROM sadhana WHERE date = ?',
    date,
  );
  if (!row) return [];
  try {
    return JSON.parse(row.tasks_json) as string[];
  } catch {
    return [];
  }
}

export async function toggleSadhanaTask(
  date: string,
  taskId: string,
): Promise<string[]> {
  const current = await getSadhana(date);
  const idx = current.indexOf(taskId);
  const updated =
    idx === -1 ? [...current, taskId] : current.filter((id) => id !== taskId);

  await getDb().runAsync(
    'INSERT OR REPLACE INTO sadhana (date, tasks_json) VALUES (?, ?)',
    date,
    JSON.stringify(updated),
  );

  return updated;
}

export async function getStreak(): Promise<number> {
  // Build a set of dates that have at least one completed task
  const rows = await getDb().getAllAsync<{ date: string }>(
    `SELECT date FROM sadhana WHERE tasks_json != '[]' ORDER BY date DESC`,
  );

  const completedDates = new Set(rows.map((r) => r.date));

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    if (completedDates.has(dateStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
