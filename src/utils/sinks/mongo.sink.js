import { connectMongo } from '../../db/mongodb.js';

export class MongoLogSink {
  /**
   * @param {string} moduleName - Module name (e.g., 'facebook', 'tiktok')
   */
  constructor(moduleName) {
    this.moduleName = moduleName || 'general';
    this.collectionName = `task_log_${this.moduleName.toLowerCase()}`;
    this.db = null;
  }

  async flush(logs) {
    if (!logs || logs.length === 0) return;

    try {
      // Connect if not already connected
      if (!this.db) {
        this.db = await connectMongo();
      }

      if (this.db) {
        const collection = this.db.collection(this.collectionName);
        await collection.insertMany(logs);
      }
    } catch (e) {
      console.error(`❌ [MongoLogSink] Lỗi khi ghi logs tới ${this.collectionName}:`, e.message);
    }
  }

  async close() {
    // Mongo connection is shared, we don't close it globally here unless shutdown
  }
}
