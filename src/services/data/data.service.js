import prisma from '../../db/client.js';
import logger from '../../utils/logger.js';

/**
 * @param {string} userId - ID của user (từ token)
 * @param {object} options - { sheetName, limit, page }
 */
async function queryData(userId, { sheetName, limit, page }) {
  const take = parseInt(limit, 10);
  const skip = (parseInt(page, 10) - 1) * take;

  try {

    // 2. Lấy tên bảng động từ config
    const tableName = sheetName; 

    if (!tableName || !prisma[tableName]) {
       throw new Error(`Tên bảng '${tableName}' không hợp lệ hoặc không tồn tại trong Prisma Client.`);
    }

    // 3. Xây dựng Where Clause
    const whereClause = {
      user_id: userId,
    };

    // 4. Lấy dữ liệu và đếm
    const dataPromise = prisma[tableName].findMany({
      where: whereClause,
      take: take,
      skip: skip,
      orderBy: {
        updatedAt: 'desc', 
      },
    });

    const countPromise = prisma[tableName].count({
      where: whereClause,
    });

    // 5. Thực thi song song
    const [data, totalCount] = await prisma.$transaction([
      dataPromise,
      countPromise,
    ]);
    
    // 6. Trả về kết quả
    return {
      success: true,
      pagination: {
        page: page,
        limit: take,
        totalRows: totalCount,
        totalPages: Math.ceil(totalCount / take),
      },
      data: data,
    };
  } catch (error) {
    logger.error(`Lỗi khi truy vấn data: ${error.message}`);
    throw new Error('Lỗi khi truy vấn cơ sở dữ liệu'); 
  }
}

/**
 * Xóa nhiều bản ghi dựa trên danh sách pkId (có hỗ trợ batch)
 * @param {string} userId - ID của user (từ token)
 * @param {string} sheetName - Tên bảng
 * @param {string[]} pkIds - Mảng các ID cần xóa
 * @param {number} batchSize - Số lượng bản ghi xóa mỗi lần (mặc định 1000)
 */
async function deleteData(userId, sheetName, pkIds, batchSize = 1000) {
  try {
    // 1. Kiểm tra input
    if (!Array.isArray(pkIds) || pkIds.length === 0) {
      throw new Error('Danh sách ID không hợp lệ hoặc rỗng');
    }

    // 2. Kiểm tra tên bảng
    if (!sheetName || !prisma[sheetName]) {
      throw new Error(`Tên bảng '${sheetName}' không hợp lệ hoặc không tồn tại trong Prisma Client.`);
    }

    // 3. Chia pkIds thành các batch nhỏ để kiểm tra
    const checkBatchSize = 500;
    const existingRecords = [];
    
    for (let i = 0; i < pkIds.length; i += checkBatchSize) {
      const batch = pkIds.slice(i, i + checkBatchSize);
      const records = await prisma[sheetName].findMany({
        where: {
          pkId: { in: batch },
        },
        select: {
          pkId: true,
          user_id: true,
        },
      });
      existingRecords.push(...records);
    }

    // 4. Kiểm tra số lượng bản ghi tìm thấy
    if (existingRecords.length === 0) {
      throw new Error('Không tìm thấy bản ghi nào');
    }

    console.log(existingRecords);

    // 5. Lọc các bản ghi thuộc về user
    const validIds = existingRecords
      .filter(record => record.user_id === userId)
      .map(record => record.pkId);

    const unauthorizedIds = existingRecords
      .filter(record => record.user_id !== userId)
      .map(record => record.pkId);

    const notFoundIds = pkIds.filter(
      pkId => !existingRecords.find(record => record.pkId === pkId)
    );

    // 6. Xóa các bản ghi hợp lệ theo batch
    let totalDeletedCount = 0;
    
    if (validIds.length > 0) {
      logger.info(
        `Bắt đầu xóa ${validIds.length} bản ghi từ bảng ${sheetName} cho user ${userId}`
      );

      // Chia validIds thành các batch
      for (let i = 0; i < validIds.length; i += batchSize) {
        const batch = validIds.slice(i, i + batchSize);
        
        try {
          const deleteResult = await prisma[sheetName].deleteMany({
            where: {
              pkId: { in: batch },
              user_id: userId,
            },
          });
          
          totalDeletedCount += deleteResult.count;
          
          logger.info(
            `Đã xóa batch ${Math.floor(i / batchSize) + 1}: ${deleteResult.count} bản ghi`
          );
        } catch (batchError) {
          logger.error(
            `Lỗi khi xóa batch ${Math.floor(i / batchSize) + 1}: ${batchError.message}`
          );
          // Tiếp tục với batch tiếp theo thay vì dừng toàn bộ
        }
      }
    }

    logger.info(
      `User ${userId} đã xóa ${totalDeletedCount}/${validIds.length} bản ghi từ bảng ${sheetName}`
    );

    // 7. Trả về kết quả chi tiết
    return {
      success: true,
      message: `Đã xóa ${totalDeletedCount} bản ghi thành công`,
      deletedCount: totalDeletedCount,
      details: {
        requested: pkIds.length,
        deleted: totalDeletedCount,
        unauthorized: unauthorizedIds.length,
        notFound: notFoundIds.length,
      },
      ...(unauthorizedIds.length > 0 && {
        unauthorizedIds: unauthorizedIds,
        unauthorizedMessage: `${unauthorizedIds.length} bản ghi không có quyền xóa`,
      }),
      ...(notFoundIds.length > 0 && {
        notFoundIds: notFoundIds,
        notFoundMessage: `${notFoundIds.length} bản ghi không tồn tại`,
      }),
    };
  } catch (error) {
    logger.error(`Lỗi khi xóa data: ${error.message}`);
    
    if (
      error.message === 'Danh sách ID không hợp lệ hoặc rỗng' ||
      error.message === 'Không tìm thấy bản ghi nào' ||
      error.message.includes('không hợp lệ')
    ) {
      throw error;
    }
    
    throw new Error('Lỗi khi xóa dữ liệu từ cơ sở dữ liệu');
  }
}

/**
 * Xóa toàn bộ dữ liệu của user trong một bảng
 * @param {string} userId - ID của user
 * @param {string} sheetName - Tên bảng
 */
async function truncateData(userId, sheetName) {
  try {
    // 1. Kiểm tra tên bảng
    if (!sheetName || !prisma[sheetName]) {
      throw new Error(`Tên bảng '${sheetName}' không hợp lệ hoặc không tồn tại trong Prisma Client.`);
    }

    // 2. Thực hiện xóa
    const deleteResult = await prisma[sheetName].deleteMany({
      where: {
        user_id: userId,
      },
    });

    logger.info(`User ${userId} đã xóa toàn bộ ${deleteResult.count} bản ghi từ bảng ${sheetName}`);

    return {
      success: true,
      message: `Đã xóa toàn bộ ${deleteResult.count} bản ghi thành công`,
      deletedCount: deleteResult.count,
    };
  } catch (error) {
    logger.error(`Lỗi khi xóa toàn bộ data: ${error.message}`);
    
    if (error.message.includes('không hợp lệ')) {
      throw error;
    }
    
    throw new Error('Lỗi khi xóa toàn bộ dữ liệu từ cơ sở dữ liệu');
  }
}

export const dataService = {
  queryData,
  deleteData,
  truncateData
};