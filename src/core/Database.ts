import { DatabaseAdapter } from '../adapters/DatabaseAdapter.js';
import { Model } from './Model.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export class Database {
  private adapter: DatabaseAdapter;
  private models: Map<string, Model> = new Map();

  constructor(adapter: DatabaseAdapter) {
    this.adapter = adapter;
  }

  async connect(): Promise<void> {
    if (this.adapter.connect) {
      await this.adapter.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.adapter.disconnect) {
      await this.adapter.disconnect();
    }
  }

  define<T = any>(name: string): Model<T> {
    const model = new Model<T>(name, this.adapter);
    this.models.set(name, model);
    
    // Dynamically attach model to the database instance
    (this as any)[name] = model;
    
    return model;
  }

  getModel<T = any>(name: string): Model<T> | undefined {
    return this.models.get(name) as Model<T> | undefined;
  }

  async loadModels(dir: string): Promise<void> {
    const absolutePath = path.isAbsolute(dir) ? dir : path.join(process.cwd(), dir);
    
    if (!fs.existsSync(absolutePath)) return;

    const getAllFiles = (dirPath: string): string[] => {
      const files: string[] = [];
      const items = fs.readdirSync(dirPath);

      for (const item of items) {
        const fullPath = path.join(dirPath, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          files.push(...getAllFiles(fullPath));
        } else if (item.endsWith('.ts') || item.endsWith('.js')) {
          files.push(fullPath);
        }
      }
      return files;
    };

    const files = getAllFiles(absolutePath);

    for (const filePath of files) {
      const fileUrl = `file://${filePath.replace(/\\/g, '/')}`;
      
      try {
        const modelModule = await import(fileUrl);
        const defineFn = modelModule.default;
        
        if (typeof defineFn === 'function') {
          defineFn(this);
        }
      } catch (err) {
        console.error(`[Database] Error loading model ${filePath}:`, err);
      }
    }
  }
}
