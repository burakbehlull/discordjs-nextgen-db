import { DatabaseAdapter } from './DatabaseAdapter.js';

export class MemoryAdapter implements DatabaseAdapter {
  private storage = new Map<string, Map<string, any>>();

  private getModelStorage(modelName: string): Map<string, any> {
    if (!this.storage.has(modelName)) {
      this.storage.set(modelName, new Map());
    }
    return this.storage.get(modelName)!;
  }

  async get(modelName: string, id: string): Promise<any> {
    return this.getModelStorage(modelName).get(id) || null;
  }

  async set(modelName: string, id: string, data: any): Promise<void> {
    this.getModelStorage(modelName).set(id, data);
  }

  async delete(modelName: string, id: string): Promise<void> {
    this.getModelStorage(modelName).delete(id);
  }

  async all(modelName: string): Promise<any[]> {
    return Array.from(this.getModelStorage(modelName).values());
  }

  async clear(modelName: string): Promise<void> {
    this.getModelStorage(modelName).clear();
  }
}
