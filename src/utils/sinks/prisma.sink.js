import prisma from '../../db/client.js';

export class PrismaLogSink {
  constructor() {
    this.name = 'Prisma (PostgreSQL)';
  }

  async flush(logs) {
    if (!logs || logs.length === 0) return;

    try {
      // Filter out API_USAGE logs and logs with metadata (not supported in TaskLog SQL schema)
      const actionableLogs = logs
        .filter(l => l.level !== 'API_USAGE')
        .map(l => {
          // eslint-disable-next-line no-unused-vars
          const { metadata, ...sqlLog } = l; // Strip the metadata before sending to Prisma
          return sqlLog;
        });

      if (actionableLogs.length === 0) return;

      await prisma.taskLog.createMany({
        data: actionableLogs
      });
    } catch (e) {
      console.error(`❌ [PrismaLogSink] Lỗi khi ghi logs:`, e.message);
    }
  }

  async close() {
    // Prisma client is global, we don't close it here
  }
}
