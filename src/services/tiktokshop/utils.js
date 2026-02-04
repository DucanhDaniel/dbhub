import { sleep } from '../../utils/sleep.js';
import { getAuthorizedShops } from './api.js';

export { sleep };

/**
 * Convert date string to Unix timestamp
 * @param {string} dateStr - Date string in YYYY-MM-DD format
 * @param {boolean} isEndOfDay - If true, set to end of day (23:59:59)
 * @returns {number|null} Unix timestamp in seconds
 */
export function dateToTimestamp(dateStr, isEndOfDay = false) {
  if (!dateStr) return null;

  const date = new Date(dateStr);

  if (isEndOfDay) {
    date.setHours(23, 59, 59, 999);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return Math.floor(date.getTime() / 1000);
}

/**
 * Format Unix timestamp to readable date string
 * @param {number} timestamp - Unix timestamp in seconds
 * @param {string} format - Date format (default: "yyyy-MM-dd HH:mm:ss")
 * @returns {string} Formatted date string
 */
export function formatTimestamp(timestamp, format = "yyyy-MM-dd HH:mm:ss") {
  if (!timestamp || timestamp <= 0) return "";

  const date = new Date(timestamp * 1000);

  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const HH = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  if (format === "yyyy-MM-dd") {
    return `${yyyy}-${MM}-${dd}`;
  }

  return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`;
}

/**
 * Map TikTok Shop order status to readable format
 * @param {string|number} status - Order status code
 * @returns {string} Readable status
 */
export function mapOrderStatus(status) {
  const statusMap = {
    "UNPAID": "Chưa thanh toán",
    "AWAITING_SHIPMENT": "Chờ giao hàng",
    "AWAITING_COLLECTION": "Chờ lấy hàng",
    "IN_TRANSIT": "Đang vận chuyển",
    "DELIVERED": "Đã giao",
    "COMPLETED": "Hoàn thành",
    "CANCELLED": "Đã hủy",
    100: "Unpaid",
    105: "Partially paid",
    111: "Awaiting shipment",
    112: "Awaiting collection",
    114: "Partially shipping",
    121: "In transit",
    122: "Delivered",
    130: "Completed",
    140: "Cancelled"
  };

  return statusMap[status] || String(status);
}

/**
 * Map settlement status to readable format
 * @param {number} status - Settlement status code
 * @returns {string} Readable status
 */
export function mapSettlementStatus(status) {
  const map = {
    1: "PAID (Đã thanh toán)",
    2: "FAILED (Thất bại)",
    3: "PROCESSING (Đang xử lý)",
    4: "PENDING (Chờ xử lý)"
  };

  return map[status] || String(status);
}

/**
 * Map transaction type to readable format
 * @param {number} type - Transaction type code
 * @returns {string} Readable transaction type
 */
export function mapTransactionType(type) {
  const map = {
    1: "Order Payment",
    2: "Platform Discount",
    3: "Shipping Fee",
    4: "Refund",
    5: "Adjustment",
    6: "Transaction Fee",
    7: "Commission",
    8: "Seller Discount",
    9: "Tax",
    10: "Logistics Fee",
    11: "Return Shipping",
    12: "Penalty Fee",
    13: "Promotion Fee",
    14: "Affiliate Commission",
    15: "Service Fee",
    16: "Insurance Fee",
    17: "Other Fee"
  };

  return map[type] || `Type ${type}`;
}

/**
 * Sleep for a random duration between min and max milliseconds
 * @param {number} min - Minimum sleep time in ms
 * @param {number} max - Maximum sleep time in ms
 * @returns {Promise<number>} Actual sleep time
 */
export async function randomSleep(min, max) {
  const sleepTime = Math.floor(Math.random() * (max - min + 1) + min);
  await sleep(sleepTime);
  return sleepTime;
}

/**
 * Split date range into monthly chunks
 * Used for APIs that have monthly query limits
 * @param {string} startDate - Start date YYYY-MM-DD
 * @param {string} endDate - End date YYYY-MM-DD
 * @returns {Array<{start: string, end: string}>} Array of date chunks
 */
export function splitDateRangeIntoMonths(startDate, endDate) {
  const chunks = [];
  const start = new Date(startDate);
  const end = new Date(endDate);

  let currentStart = new Date(start);

  while (currentStart <= end) {
    // Get last day of current month
    const currentEnd = new Date(currentStart.getFullYear(), currentStart.getMonth() + 1, 0);

    // If month end exceeds total end date, use total end date
    const chunkEnd = currentEnd > end ? end : currentEnd;

    chunks.push({
      start: formatTimestamp(Math.floor(currentStart.getTime() / 1000), "yyyy-MM-dd"),
      end: formatTimestamp(Math.floor(chunkEnd.getTime() / 1000), "yyyy-MM-dd")
    });

    // Move to first day of next month
    currentStart = new Date(currentStart.getFullYear(), currentStart.getMonth() + 1, 1);
  }

  return chunks;
}

/**
 * Get shop cipher from shop info
 * If shop_cipher exists in shopInfo, returns shopInfo as-is
 * If not, fetches authorized shops via API, matches by ID, and adds shop_cipher to shopInfo
 *
 * @param {Object} shopInfo - Shop information object with { id, name, shop_cipher? }
 * @param {string} accessToken - TikTok Shop access token
 * @param {Object} task_logger - Logger instance
 * @returns {Promise<Object>} shopInfo with shop_cipher populated
 */
export async function getShopCipher(shopInfo, accessToken, task_logger) {
  // If shop_cipher already exists, return shopInfo immediately
  if (shopInfo.shop_cipher) {
    return shopInfo;
  }

  // Fetch authorized shops from API
  try {
    const authorizedShops = await getAuthorizedShops(accessToken, task_logger);

    // Find matching shop by ID
    const matchedShop = authorizedShops.find(shop => shop.id === shopInfo.id);

    if (matchedShop && matchedShop.cipher) {
      // Add shop_cipher to shopInfo
      shopInfo.shop_cipher = matchedShop.cipher;
      task_logger.info(`[TTS] Shop cipher retrieved for shop: ${shopInfo.name}`);
    } else {
      task_logger.warn(`[TTS] Shop cipher not found for shop ID: ${shopInfo.id}. Using ID as fallback.`);
      // Fallback: use shop ID if cipher not found
      shopInfo.shop_cipher = shopInfo.id;
    }
  } catch (error) {
    task_logger.error(`[TTS] Error fetching shop cipher: ${error.message}. Using ID as fallback.`);
    // Fallback on error: use shop ID
    shopInfo.shop_cipher = shopInfo.id;
  }

  return shopInfo;
}

/**
 * Chunk array into smaller batches
 * @param {Array} array - Array to chunk
 * @param {number} size - Chunk size
 * @returns {Array<Array>} Array of chunks
 */
export function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Safe parse float with fallback
 * @param {any} value - Value to parse
 * @param {number} fallback - Fallback value (default: 0)
 * @returns {number} Parsed float or fallback
 */
export function safeParseFloat(value, fallback = 0) {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? fallback : parsed;
}

/**
 * Safe parse int with fallback
 * @param {any} value - Value to parse
 * @param {number} fallback - Fallback value (default: 0)
 * @returns {number} Parsed int or fallback
 */
export function safeParseInt(value, fallback = 0) {
  const parsed = parseInt(value);
  return isNaN(parsed) ? fallback : parsed;
}

/**
 * Extract breakdown value from array by type
 * Used for TikTok Shop breakdown fields (e.g., gmv_breakdowns)
 * @param {Array} breakdownArray - Array of breakdown objects
 * @param {string} type - Type to find (e.g., "LIVE", "VIDEO")
 * @returns {number} Breakdown value or 0
 */
export function getBreakdownValue(breakdownArray, type) {
  if (!breakdownArray || !Array.isArray(breakdownArray)) return 0;

  const found = breakdownArray.find(item => item.type === type);
  return found ? safeParseFloat(found.amount) : 0;
}

/**
 * Log TikTok Shop specific messages with consistent format
 * @param {Object} task_logger - Logger instance
 * @param {string} message - Log message
 * @param {string} level - Log level (info, warn, error)
 */
export function logTiktokShop(task_logger, message, level = 'info') {
  if (task_logger && typeof task_logger[level] === 'function') {
    task_logger[level](`[TTS] ${message}`);
  }
}

/**
 * Validate required fields in object
 * @param {Object} obj - Object to validate
 * @param {Array<string>} requiredFields - Required field names
 * @throws {Error} If any required field is missing
 */
export function validateRequiredFields(obj, requiredFields) {
  const missing = requiredFields.filter(field => !obj[field]);

  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }
}

/**
 * Retry async function with exponential backoff
 * @param {Function} fn - Async function to retry
 * @param {number} maxRetries - Maximum retry attempts (default: 3)
 * @param {number} baseDelay - Base delay in ms (default: 1000)
 * @returns {Promise<any>} Function result
 */
export async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
  let lastError;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}
