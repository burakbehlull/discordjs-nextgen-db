import 'discordjs-nextgen';
import { Database } from './Database.js';
import { MemoryAdapter } from '../adapters/MemoryAdapter.js';
import type { DatabaseAdapter } from '../adapters/DatabaseAdapter.js';
import type { App } from 'discordjs-nextgen';

declare module 'discordjs-nextgen' {
  interface App {
    db: Database;
    models(dir: string): this;
  }

  interface Context {
    db: Database;
  }
}

export interface DatabasePluginOptions {
  adapter?: DatabaseAdapter;
  folder?: string;
}

export class DatabasePlugin {
  name = 'database';
  private adapter: DatabaseAdapter;
  private folder?: string;

  constructor(options: DatabasePluginOptions = {}) {
    this.adapter = options.adapter || new MemoryAdapter();
    this.folder = options.folder;
  }

  async setup(app: App): Promise<void> {
    const db = new Database(this.adapter);
    await db.connect();

    // Attach to app
    Object.defineProperty(app, 'db', {
      value: db,
      writable: false,
    });

    // Add models method to app (manual loading)
    (app as any).models = function(dir: string) {
      db.loadModels(dir);
      return this;
    };

    // Auto-load models if folder is provided
    if (this.folder) {
      await db.loadModels(this.folder);
    }

    // ctx.db via middleware
    app.use(async (ctx, next) => {
      Object.defineProperty(ctx, 'db', {
        value: db,
        writable: false,
      });
      await next();
    });
  }
}
