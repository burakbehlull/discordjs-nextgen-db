import { DatabaseAdapter } from './DatabaseAdapter.js';

export interface SQLiteAdapterOptions {
  path?: string;
}

export class SQLiteAdapter implements DatabaseAdapter {
  private db: any;
  private path: string;

  constructor(options: SQLiteAdapterOptions = {}) {
    this.path = options.path || 'database.sqlite';
  }

  async connect(): Promise<void> {
    let Database;
    try {
      // @ts-ignore
      const mod = await import('better-sqlite3');
      Database = mod.default || mod;
    } catch {
      throw new Error("SQLiteAdapter kullanmak için 'better-sqlite3' kurmalısın: npm install better-sqlite3");
    }
    
    this.db = new Database(this.path);
    this.db.pragma('journal_mode = WAL');
  }

  private ensureTable(modelName: string): void {
    this.db.prepare(`
      CREATE TABLE IF NOT EXISTS "${modelName}" (
        id TEXT PRIMARY KEY,
        data TEXT
      )
    `).run();
  }

  async get(modelName: string, id: string): Promise<any> {
    this.ensureTable(modelName);
    const row = this.db.prepare(`SELECT data FROM "${modelName}" WHERE id = ?`).get(id);
    return row ? JSON.parse(row.data) : null;
  }

  async set(modelName: string, id: string, data: any): Promise<void> {
    this.ensureTable(modelName);
    const json = JSON.stringify(data);
    this.db.prepare(`
      INSERT INTO "${modelName}" (id, data) 
      VALUES (?, ?) 
      ON CONFLICT(id) DO UPDATE SET data = excluded.data
    `).run(id, json);
  }

  async delete(modelName: string, id: string): Promise<void> {
    this.ensureTable(modelName);
    this.db.prepare(`DELETE FROM "${modelName}" WHERE id = ?`).run(id);
  }

  async all(modelName: string): Promise<any[]> {
    this.ensureTable(modelName);
    const rows = this.db.prepare(`SELECT data FROM "${modelName}"`).all();
    return rows.map((row: any) => JSON.parse(row.data));
  }

  async clear(modelName: string): Promise<void> {
    this.ensureTable(modelName);
    this.db.prepare(`DELETE FROM "${modelName}"`).run();
  }
}
