export interface DatabaseAdapter {
  connect?(): Promise<void>;
  disconnect?(): Promise<void>;
  
  get(modelName: string, id: string): Promise<any>;
  set(modelName: string, id: string, data: any): Promise<void>;
  delete(modelName: string, id: string): Promise<void>;
  all(modelName: string): Promise<any[]>;
  clear(modelName: string): Promise<void>;
}
