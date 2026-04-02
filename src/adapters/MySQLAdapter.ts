import { DatabaseAdapter } from './DatabaseAdapter.js';

export interface MySQLAdapterOptions {
  host?: string;
  user?: string;
  password?: string;
  database?: string;
  port?: number;
}

export class MySQLAdapter implements DatabaseAdapter {
  private connection: any;
  private options: MySQLAdapterOptions;

  constructor(options: MySQLAdapterOptions = {}) {
    this.options = {
      host: 'localhost',
      user: 'root',
      database: 'nextgen',
      ...options
    };
  }

  async connect(): Promise<void> {
    let mysql;
    try {
      // @ts-ignore
      const mod = await import('mysql2/promise');
      mysql = mod.default || mod;
    } catch {
      throw new Error("MySQLAdapter kullanmak için 'mysql2' kurmalısın: npm install mysql2");
    }

    this.connection = await mysql.createConnection(this.options);
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.end();
    }
  }

  private async ensureTable(modelName: string): Promise<void> {
    await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS \`${modelName}\` (
        id VARCHAR(255) PRIMARY KEY,
        data JSON
      )
    `);
  }

  async get(modelName: string, id: string): Promise<any> {
    await this.ensureTable(modelName);
    const [rows]: any = await this.connection.execute(
      `SELECT data FROM \`${modelName}\` WHERE id = ?`,
      [id]
    );
    return rows.length > 0 ? rows[0].data : null;
  }

  async set(modelName: string, id: string, data: any): Promise<void> {
    await this.ensureTable(modelName);
    const json = JSON.stringify(data);
    await this.connection.execute(
      `INSERT INTO \`${modelName}\` (id, data) VALUES (?, ?) 
       ON DUPLICATE KEY UPDATE data = VALUES(data)`,
      [id, json]
    );
  }

  async delete(modelName: string, id: string): Promise<void> {
    await this.ensureTable(modelName);
    await this.connection.execute(
      `DELETE FROM \`${modelName}\` WHERE id = ?`,
      [id]
    );
  }

  async all(modelName: string): Promise<any[]> {
    await this.ensureTable(modelName);
    const [rows]: any = await this.connection.execute(`SELECT data FROM \`${modelName}\``);
    return rows.map((row: any) => row.data);
  }

  async clear(modelName: string): Promise<void> {
    await this.ensureTable(modelName);
    await this.connection.execute(`DELETE FROM \`${modelName}\``);
  }
}
