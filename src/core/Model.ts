import { DatabaseAdapter } from '../adapters/DatabaseAdapter.js';

export class Model<T = any> {
  constructor(
    private readonly name: string,
    private readonly adapter: DatabaseAdapter
  ) {}

  async create(id: string, data: T): Promise<void> {
    await this.adapter.set(this.name, id, data);
  }

  async get(id: string): Promise<T | null> {
    return await this.adapter.get(this.name, id);
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    const current = await this.get(id);
    if (!current) return null;

    const updated = { ...current, ...data };
    await this.adapter.set(this.name, id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.adapter.delete(this.name, id);
  }

  async all(): Promise<T[]> {
    return await this.adapter.all(this.name);
  }

  async clear(): Promise<void> {
    await this.adapter.clear(this.name);
  }

  async set(id: string, data: T): Promise<void> {
    await this.adapter.set(this.name, id, data);
  }
}
