import { MongoClient } from 'mongodb';
import logger from '../utils/logger.js';

const uri = process.env.MONGODB_LOG_URI;
const dbName = 'opendb_logs';

let client;
let db;

/**
 * Kết nối tới MongoDB (chỉ thực hiện 1 lần)
 */
export async function connectMongo() {
  if (db) return db;

  if (!uri) {
    logger.warn('MONGODB_LOG_URI không được cấu hình. MongoDB sink sẽ bị vô hiệu hóa.');
    return null;
  }

  try {
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(dbName);
    logger.info('Đã kết nối tới MongoDB thành công (cho Task Logging).');
    return db;
  } catch (error) {
    logger.error('Lỗi kết nối MongoDB:', error.message);
    return null;
  }
}

/**
 * Lấy instance database
 */
export function getMongoDb() {
  return db;
}

/**
 * Đóng kết nối
 */
export async function closeMongo() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
