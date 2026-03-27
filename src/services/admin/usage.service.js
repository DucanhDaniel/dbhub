import prisma from '../../db/client.js';

/**
 * Service tính toán mức độ sử dụng dữ liệu của người dùng
 */
export const usageService = {
  /**
   * Tính tổng số dòng dữ liệu và dung lượng của từng User (Sử dụng hàm SQL tối ưu)
   */
  async getUserStorageUsage() {
    // Đảm bảo hàm SQL tồn tại trong Postgres
    await this.ensureSqlFunction();

    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true }
    });

    const usageData = [];

    for (const user of users) {
      // Gọi hàm SQL tối ưu để lấy thống kê cho từng User
      const stats = await prisma.$queryRaw`
        SELECT * FROM estimate_user_storage_fast(${user.id})
      `;

      let totalRows = 0;
      let totalSizeBytes = 0;
      const tableDetails = {};

      if (Array.isArray(stats)) {
        stats.forEach((row) => {
          const rows = Number(row.so_dong);
          const bytes = Number(row.dung_luong_uoc_tinh_bytes);
          
          totalRows += rows;
          totalSizeBytes += bytes;
          
          tableDetails[row.ten_bang] = {
            rows,
            sizeMB: Number((bytes / (1024 * 1024)).toFixed(2))
          };
        });
      }

      usageData.push({
        userId: user.id,
        username: user.username,
        email: user.email,
        totalRows,
        totalSizeMB: Number((totalSizeBytes / (1024 * 1024)).toFixed(2)),
        tableDetails
      });
    }

    return usageData;
  },

  /**
   * Đảm bảo hàm SQL ước tính dung lượng tồn tại trong Database
   */
  async ensureSqlFunction() {
    try {
      await prisma.$executeRawUnsafe(`
        CREATE OR REPLACE FUNCTION estimate_user_storage_fast(target_user_id TEXT)
        RETURNS TABLE(ten_bang TEXT, so_dong BIGINT, dung_luong_uoc_tinh_bytes BIGINT) AS $$
        DECLARE
            r RECORD;
            v_count BIGINT;
            v_avg_row_size BIGINT;
            v_sql_count TEXT;
        BEGIN
            FOR r IN 
                SELECT table_schema, table_name 
                FROM information_schema.columns 
                WHERE column_name = 'user_id' 
                  AND table_schema NOT IN ('information_schema', 'pg_catalog')
            LOOP
                -- 1. Đếm số dòng của User (Tận dụng Index)
                v_sql_count := format('SELECT COUNT(*) FROM %I.%I WHERE user_id = $1', r.table_schema, r.table_name);
                EXECUTE v_sql_count USING target_user_id INTO v_count;

                -- Nếu user có dữ liệu trong bảng này
                IF v_count > 0 THEN
                    -- 2. Lấy kích thước trung bình 1 dòng từ Metadata hệ thống
                    SELECT (pg_table_size(c.oid) / NULLIF(reltuples, 0))::bigint
                    INTO v_avg_row_size
                    FROM pg_class c
                    JOIN pg_namespace n ON n.oid = c.relnamespace
                    WHERE n.nspname = r.table_schema AND c.relname = r.table_name;

                    -- 3. Trả về kết quả ước tính
                    ten_bang := r.table_name;
                    so_dong := v_count;
                    dung_luong_uoc_tinh_bytes := v_count * COALESCE(v_avg_row_size, 0);
                    RETURN NEXT;
                END IF;
            END LOOP;
        END;
        $$ LANGUAGE plpgsql;
      `);
    } catch (error) {
      console.error('Error creating SQL function:', error);
    }
  },

  /**
   * Lấy tổng dung lượng DB (Postgres specific)
   */
  async getDatabaseSize() {
    try {
      const result = await prisma.$queryRaw`SELECT pg_size_pretty(pg_database_size(current_database())) as size`;
      return result[0].size;
    } catch (error) {
      return 'Unknown';
    }
  }
};
