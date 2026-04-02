import { DatabaseAdapter } from './DatabaseAdapter.js';

export interface MongooseAdapterOptions {
  uri: string;
}

export class MongooseAdapter implements DatabaseAdapter {
  private mongoose: any;
  private uri: string;
  private models: Map<string, any> = new Map();

  constructor(options: MongooseAdapterOptions) {
    this.uri = options.uri;
  }

  async connect(): Promise<void> {
    try {
      // @ts-ignore
      const mod = await import('mongoose');
      this.mongoose = mod.default || mod;
    } catch {
      throw new Error("MongooseAdapter kullanmak için 'mongoose' kurmalısın: npm install mongoose");
    }

    await this.mongoose.connect(this.uri);
  }

  async disconnect(): Promise<void> {
    if (this.mongoose) {
      await this.mongoose.disconnect();
    }
  }

  private getModel(modelName: string): any {
    if (this.models.has(modelName)) {
      return this.models.get(modelName);
    }

    const schema = new this.mongoose.Schema({
      id: { type: String, required: true, unique: true },
      data: { type: Object, required: true }
    }, { versionKey: false });

    const model = this.mongoose.model(modelName, schema);
    this.models.set(modelName, model);
    return model;
  }

  async get(modelName: string, id: string): Promise<any> {
    const model = this.getModel(modelName);
    const doc = await model.findOne({ id }).lean();
    return doc ? doc.data : null;
  }

  async set(modelName: string, id: string, data: any): Promise<void> {
    const model = this.getModel(modelName);
    await model.findOneAndUpdate(
      { id },
      { data },
      { upsert: true, new: true }
    );
  }

  async delete(modelName: string, id: string): Promise<void> {
    const model = this.getModel(modelName);
    await model.deleteOne({ id });
  }

  async all(modelName: string): Promise<any[]> {
    const model = this.getModel(modelName);
    const docs = await model.find({}).lean();
    return docs.map((doc: any) => doc.data);
  }

  async clear(modelName: string): Promise<void> {
    const model = this.getModel(modelName);
    await model.deleteMany({});
  }
}
