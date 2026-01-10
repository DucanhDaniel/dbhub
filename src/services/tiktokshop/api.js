import axios from 'axios';
import crypto from 'crypto';
import { sleep } from '../../utils/sleep.js';

// API Configuration
const TIKTOK_SHOP_BASE_URL = process.env.TIKTOK_SHOP_BASE_URL || "https://open-api.tiktokglobalshop.com";
const TIKTOK_SHOP_AUTH_URL = "https://auth.tiktok-shops.com";
const TIKTOK_SHOP_APP_KEY = process.env.TIKTOK_SHOP_APP_KEY;
const TIKTOK_SHOP_SECRET = process.env.TIKTOK_SHOP_SECRET;

// Validate required environment variables
if (!TIKTOK_SHOP_APP_KEY) {
  throw new Error('Missing required environment variable: TIKTOK_SHOP_APP_KEY');
}
if (!TIKTOK_SHOP_SECRET) {
  throw new Error('Missing required environment variable: TIKTOK_SHOP_SECRET');
}

/**
 * Generate TikTok Shop API signature
 * @param {string} path - API path (e.g., "/order/202309/orders/search")
 * @param {Object} params - Query parameters
 * @param {string} appSecret - App secret key
 * @param {string} body - Request body (JSON string)
 * @returns {string} HMAC-SHA256 signature
 */
function generateTiktokShopSignature(path, params, appSecret, body = "") {
  // Filter out 'sign' and 'access_token' from params
  const keys = Object.keys(params).filter(key => key !== 'sign' && key !== 'access_token');
  keys.sort();

  // Build param string
  let paramString = '';
  for (let i = 0; i < keys.length; i++) {
    paramString += keys[i] + params[keys[i]];
  }

  // Create string to sign: appSecret + path + paramString + body + appSecret
  const stringToSign = appSecret + path + paramString + body + appSecret;

  // Compute HMAC-SHA256
  const hmac = crypto.createHmac('sha256', appSecret);
  hmac.update(stringToSign);
  return hmac.digest('hex');
}

/**
 * Refresh TikTok Shop access token
 * @param {string} refreshToken - Current refresh token
 * @returns {Object} New token data { access_token, refresh_token, expires_in }
 */
async function refreshTiktokShopToken(refreshToken) {
  const path = "/api/v2/token/refresh";
  const params = {
    app_key: TIKTOK_SHOP_APP_KEY,
    app_secret: TIKTOK_SHOP_SECRET,
    refresh_token: refreshToken,
    grant_type: "refresh_token"
  };

  const queryString = Object.keys(params)
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');

  const url = `${TIKTOK_SHOP_AUTH_URL}${path}?${queryString}`;

  try {
    const response = await axios.get(url, {
      validateStatus: () => true
    });

    if (response.status !== 200) {
      throw new Error(`Token refresh failed: HTTP ${response.status}`);
    }

    const data = response.data;
    if (data.code !== 0) {
      throw new Error(`Token refresh failed (${data.code}): ${data.message}`);
    }

    return {
      access_token: data.data.access_token,
      refresh_token: data.data.refresh_token,
      expires_in: data.data.access_token_expire_in
    };
  } catch (error) {
    throw new Error(`Failed to refresh TikTok Shop token: ${error.message}`);
  }
}

/**
 * Main TikTok Shop API fetch function
 * @param {string} path - API path
 * @param {string} method - HTTP method (GET/POST)
 * @param {Object} queryParams - Query string parameters
 * @param {Object} bodyPayload - Request body (for POST)
 * @param {string} accessToken - TikTok Shop access token
 * @param {Object} task_logger - Logger instance
 * @returns {Object} API response data
 */
export async function fetchTiktokShopApi(path, method, queryParams = {}, bodyPayload = null, accessToken, task_logger) {
  const appKey = TIKTOK_SHOP_APP_KEY;
  const appSecret = TIKTOK_SHOP_SECRET;

  // Common parameters
  const commonParams = {
    app_key: appKey,
    timestamp: Math.floor(Date.now() / 1000).toString(),
    ...queryParams
  };

  // Prepare body
  let bodyString = "";
  if (method.toUpperCase() === 'POST' && bodyPayload) {
    bodyString = JSON.stringify(bodyPayload);
  }

  // Generate signature
  commonParams.sign = generateTiktokShopSignature(path, commonParams, appSecret, bodyString);

  // Build URL
  const queryString = Object.keys(commonParams)
    .map(key => `${key}=${encodeURIComponent(commonParams[key])}`)
    .join('&');
  const url = `${TIKTOK_SHOP_BASE_URL}${path}?${queryString}`;

  // Request options
  const options = {
    method: method.toLowerCase(),
    headers: {
      'x-tts-access-token': accessToken,
      'Content-Type': 'application/json'
    },
    validateStatus: () => true
  };

  if (bodyString) {
    options.data = bodyString;
  }

  // Log request
  if (task_logger) {
    task_logger.info(`[TTS API] ${method.toUpperCase()} ${path}`);
  }

  try {
    const response = await axios(url, options);

    // Parse response
    let data;
    try {
      data = response.data;
    } catch (e) {
      throw new Error(`Failed to parse API response: ${response.data?.substring(0, 100)}`);
    }

    // Check API response code
    if (data.code !== 0) {
      throw new Error(`TikTok Shop API Error (${data.code}): ${data.message}`);
    }

    return data.data;
  } catch (error) {
    if (task_logger) {
      task_logger.error(`[TTS API ERROR] ${error.message}`);
    }
    throw error;
  }
}

/**
 * Fetch all pages with pagination (for GET requests)
 * @param {string} path - API path
 * @param {Object} baseParams - Base query parameters
 * @param {string} accessToken - Access token
 * @param {Object} task_logger - Logger instance
 * @param {number} maxPages - Maximum pages to fetch (default: 100)
 * @returns {Array} All results combined
 */
export async function fetchAllTiktokShopPages(path, baseParams, accessToken, task_logger, maxPages = 100) {
  let allResults = [];
  let pageToken = "";
  let hasMore = true;
  let pageCount = 0;

  while (hasMore && pageCount < maxPages) {
    pageCount++;

    const params = {
      ...baseParams,
      page_token: pageToken
    };

    try {
      const response = await fetchTiktokShopApi(path, "GET", params, null, accessToken, task_logger);

      // Extract data (structure may vary by endpoint)
      const items = response.orders || response.products || response.transactions || response.statements || [];

      if (items.length > 0) {
        allResults = allResults.concat(items);
        pageToken = response.next_page_token;
        hasMore = !!pageToken;

        if (task_logger) {
          task_logger.info(`[TTS API] Fetched page ${pageCount}, got ${items.length} items`);
        }
      } else {
        hasMore = false;
      }

      if (hasMore) {
        await sleep(200); // Rate limiting
      }
    } catch (error) {
      if (task_logger) {
        task_logger.error(`[TTS API] Error fetching page ${pageCount}: ${error.message}`);
      }
      hasMore = false;
    }
  }

  return allResults;
}

/**
 * Fetch TikTok Shop API with POST method and pagination
 * @param {string} path - API path
 * @param {Object} queryParams - Query parameters
 * @param {Object} bodyPayload - POST body payload
 * @param {string} accessToken - Access token
 * @param {Object} task_logger - Logger instance
 * @param {number} maxPages - Maximum pages to fetch
 * @returns {Array} All results
 */
export async function fetchAllTiktokShopPagesPost(path, queryParams, bodyPayload, accessToken, task_logger, maxPages = 100) {
  let allResults = [];
  let pageToken = "";
  let hasMore = true;
  let pageCount = 0;

  while (hasMore && pageCount < maxPages) {
    pageCount++;

    const params = {
      ...queryParams,
      page_token: pageToken
    };

    try {
      const response = await fetchTiktokShopApi(path, "POST", params, bodyPayload, accessToken, task_logger);

      const items = response.orders || response.products || response.transactions || [];

      if (items.length > 0) {
        allResults = allResults.concat(items);
        pageToken = response.next_page_token;
        hasMore = !!pageToken;

        if (task_logger) {
          task_logger.info(`[TTS API POST] Fetched page ${pageCount}, got ${items.length} items`);
        }
      } else {
        hasMore = false;
      }

      if (hasMore) {
        await sleep(200);
      }
    } catch (error) {
      if (task_logger) {
        task_logger.error(`[TTS API POST] Error on page ${pageCount}: ${error.message}`);
      }
      hasMore = false;
    }
  }

  return allResults;
}

/**
 * Get all product IDs and SKUs for a shop
 * @param {Object} shopInfo - Shop information
 * @param {string} accessToken - Access token
 * @param {Object} task_logger - Logger instance
 * @returns {Array} Array of { id, name, skus }
 */
export async function getAllTiktokShopProductIds(shopInfo, accessToken, task_logger) {
  const shopCipher = shopInfo.shop_cipher || shopInfo.id;
  let productIds = [];
  let pageToken = "";
  let hasMore = true;
  let loopCount = 0;

  while (hasMore && loopCount < 50) {
    loopCount++;
    try {
      const response = await fetchTiktokShopApi(
        "/product/202309/products/search",
        "POST",
        {
          shop_cipher: String(shopCipher),
          page_size: 100,
          page_token: pageToken
        },
        { status: "ACTIVATE" },
        accessToken,
        task_logger
      );

      if (response.products) {
        response.products.forEach(p => {
          const productName = p.title || p.name || "Unknown Product";
          const skuIds = (p.skus || []).map(s => s.id).join(", ");

          productIds.push({
            id: p.id,
            name: productName,
            skus: skuIds
          });
        });
      }

      pageToken = response.next_page_token;
      hasMore = !!pageToken;

      if (hasMore) {
        await sleep(200);
      }
    } catch (e) {
      if (task_logger) {
        task_logger.warn(`Error fetching products page ${loopCount}: ${e.message}`);
      }
      hasMore = false;
    }
  }

  return productIds;
}

/**
 * Create signed request for batch fetching (fetchAll)
 * Used for parallel API calls
 * @param {string} path - API path
 * @param {string} method - HTTP method
 * @param {Object} queryParams - Query parameters
 * @param {string} accessToken - Access token
 * @returns {Object} Axios request config
 */
export function createSignedRequestTTS(path, method, queryParams, accessToken) {
  const appKey = TIKTOK_SHOP_APP_KEY;
  const appSecret = TIKTOK_SHOP_SECRET;

  const commonParams = {
    app_key: appKey,
    timestamp: Math.floor(Date.now() / 1000).toString(),
    ...queryParams
  };

  commonParams.sign = generateTiktokShopSignature(path, commonParams, appSecret, "");

  const queryString = Object.keys(commonParams)
    .map(key => `${key}=${encodeURIComponent(commonParams[key])}`)
    .join('&');
  const url = `${TIKTOK_SHOP_BASE_URL}${path}?${queryString}`;

  return {
    url: url,
    method: method.toLowerCase(),
    headers: {
      'x-tts-access-token': accessToken,
      'Content-Type': 'application/json'
    },
    validateStatus: () => true
  };
}

/**
 * In-memory cache for authorized shops list
 * In a production environment, this should be replaced with Redis or a database
 */
let shopListCache = {};

/**
 * Get authorized shops list from TikTok Shop API
 * This function fetches the list of shops that the app is authorized to access
 * and caches it for future use
 *
 * @param {string} accessToken - TikTok Shop access token
 * @param {Object} task_logger - Logger instance
 * @param {string} cacheKey - Optional cache key (default: access_token hash)
 * @returns {Array} Array of shop objects with {id, name, region, type, cipher}
 */
export async function getAuthorizedShops(accessToken, task_logger, cacheKey = null) {
  const path = "/authorization/202309/shops";

  try {
    // Call API to get authorized shops
    const responseData = await fetchTiktokShopApi(
      path,
      "GET",
      {},
      null,
      accessToken,
      task_logger
    );

    if (responseData && responseData.shops) {
      // Map to required format
      const shopList = responseData.shops.map(shop => ({
        id: shop.id,
        name: shop.name,
        region: shop.region,
        type: shop.type,
        cipher: shop.cipher // Important for future API calls
      }));

      // Cache the shop list
      const key = cacheKey || accessToken;
      shopListCache[key] = shopList;

      if (task_logger) {
        task_logger.info(`[TTS] Fetched ${shopList.length} authorized shops`);
      }

      return shopList;
    }

    return [];
  } catch (error) {
    if (task_logger) {
      task_logger.error(`[TTS] Error fetching authorized shops: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Get shop cipher from cached shop list
 * This is an internal helper function used by getShopCipher
 *
 * @param {Object} shopInfo - Shop information object
 * @param {string} cacheKey - Cache key to lookup
 * @returns {string|null} Shop cipher or null if not found
 */
function getShopCipherFromCache(shopInfo, cacheKey) {
  if (!shopInfo || !shopInfo.id) return null;

  try {
    const cachedShops = shopListCache[cacheKey];
    if (!cachedShops || !Array.isArray(cachedShops)) return null;

    const found = cachedShops.find(s => String(s.id) === String(shopInfo.id));
    if (found && found.cipher) {
      return found.cipher;
    }
  } catch (e) {
    // Silently fail, will return null
  }

  return null;
}

/**
 * Get shop cipher for API calls
 * Tries multiple sources in order:
 * 1. shopInfo.cipher (if already present)
 * 2. Cached shop list (from previous getAuthorizedShops call)
 * 3. Falls back to shopInfo.id
 *
 * @param {Object} shopInfo - Shop information object
 * @param {string} cacheKey - Optional cache key (default: checks all cached entries)
 * @returns {string} Shop cipher or ID
 */
export function getShopCipherFromShopInfo(shopInfo, cacheKey = null) {
  // Priority 1: Check if cipher is already in shopInfo
  if (shopInfo.cipher) return shopInfo.cipher;

  // Priority 2: Try to get from cache
  if (cacheKey) {
    const cachedCipher = getShopCipherFromCache(shopInfo, cacheKey);
    if (cachedCipher) return cachedCipher;
  } else {
    // Try all cached entries
    for (const key in shopListCache) {
      const cachedCipher = getShopCipherFromCache(shopInfo, key);
      if (cachedCipher) return cachedCipher;
    }
  }

  // Priority 3: Fallback to shop ID
  return shopInfo.id;
}

/**
 * Clear shop list cache
 * @param {string} cacheKey - Optional specific key to clear, if not provided clears all
 */
export function clearShopListCache(cacheKey = null) {
  if (cacheKey) {
    delete shopListCache[cacheKey];
  } else {
    shopListCache = {};
  }
}

export { refreshTiktokShopToken };
