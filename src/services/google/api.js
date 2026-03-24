import axios from 'axios';
import {
  UI_TO_GAQL_MAP,
  MICROS_PROCESSING_MAP,
  GADS_API_VERSION
} from './constants.js';
import {
  uniqueKeepOrder_,
  sanitizeId_,
  getByPath_,
  parseSearchStreamMinimal_,
  safeTruncate_
} from './helpers.js';

export async function fetchGoogleAdsSearchStream(options, template, accessToken, developerToken, task_logger) {
  if (!accessToken) throw new Error('Chưa có ACCESS TOKEN hợp lệ.');
  if (!developerToken) throw new Error('Thiếu DEVELOPER_TOKEN.');

  const selectedFriendlyNames = (options.selectedFields || []).map(String);
  const mandatoryFriendlyNames = (template.mandatory_fields || []).map(String);

  const allFriendlyNames = uniqueKeepOrder_([...mandatoryFriendlyNames, ...selectedFriendlyNames]);

  const allTechnicalFields = uniqueKeepOrder_(
    allFriendlyNames
      .map(friendlyName => {
        const technicalName = UI_TO_GAQL_MAP[friendlyName];
        if (!technicalName) {
          task_logger?.warn(`[fetchGoogleAdsSearchStream] Không tìm thấy bản dịch cho tên thân thiện: "${friendlyName}"`);
        }
        return technicalName;
      })
      .filter(Boolean)
  );

  const microsFieldsToQuery = new Set();

  if (allFriendlyNames.includes('Tỷ lệ chuyển đổi')) {
    allTechnicalFields.push('metrics.conversions', 'metrics.clicks');
  }
  if (allFriendlyNames.includes('Tỷ lệ tất cả CĐ')) {
    allTechnicalFields.push('metrics.all_conversions', 'metrics.clicks');
  }

  allFriendlyNames.forEach(friendlyName => {
    for (const techField in MICROS_PROCESSING_MAP) {
      if (MICROS_PROCESSING_MAP[techField] === friendlyName) {
        microsFieldsToQuery.add(techField);
      }
    }
  });

  const fieldsForQuery = uniqueKeepOrder_([
    ...allTechnicalFields,
    ...Array.from(microsFieldsToQuery)
  ]);

  const costIndex = fieldsForQuery.indexOf('metrics.cost');
  if (costIndex > -1) {
    fieldsForQuery.splice(costIndex, 1);
  }

  const hasDateField = fieldsForQuery.includes('segments.date');
  const startDate = options.startDate ? String(options.startDate) : null;
  const endDate = options.endDate ? String(options.endDate) : null;

  const resource = String(template.resource || 'campaign');
  const whereParts = [];
  if (hasDateField && startDate && endDate) {
    whereParts.push(`segments.date BETWEEN '${startDate}' AND '${endDate}'`);
  }

  if (resource === 'location_view') {
    whereParts.push("campaign_criterion.type = 'LOCATION'");
  }

  const gaql =
    `SELECT ${fieldsForQuery.join(', ')} ` +
    `FROM ${resource} ` +
    (whereParts.length ? `WHERE ${whereParts.join(' AND ')} ` : '') +
    (hasDateField ? `ORDER BY segments.date ASC` : '');

  task_logger?.info(`[GAQL Query] ${gaql}`);

  const outputHeaders = uniqueKeepOrder_(['account_id', 'account_name', ...allFriendlyNames]);

  const base = `https://googleads.googleapis.com/${GADS_API_VERSION}`;
  const accounts = Array.isArray(options.accountsToProcess) ? options.accountsToProcess : [];
  if (!accounts.length) throw new Error('options.accountsToProcess trống.');

  const dataToWrite = [];

  for (const acc of accounts) {
    const customerId = sanitizeId_(acc?.id);
    if (!customerId) continue;

    const url = `${base}/customers/${encodeURIComponent(customerId)}/googleAds:searchStream`;

    console.log("url: ", url);

    const headers = {
      Authorization: `Bearer ${String(accessToken).trim()}`,
      'developer-token': String(developerToken).trim(),
      'Content-Type': 'application/json'
    };

    const perAccountMcc = sanitizeId_(acc?.mccId);
    const fallbackMcc = sanitizeId_(options?.loginCustomerId);
    if (perAccountMcc) {
      headers['login-customer-id'] = perAccountMcc;
    } else if (fallbackMcc) {
      headers['login-customer-id'] = fallbackMcc;
    }

    const payload = JSON.stringify({ query: gaql });

    let resp, code, body;
    try {
      const response = await axios.post(url, payload, {
        headers,
        validateStatus: () => true
      });
      code = response.status;
      body = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);

      if (code === 403 && body && body.indexOf('USER_PERMISSION_DENIED') !== -1 && !headers['login-customer-id'] && fallbackMcc) {
        const headersRetry = { ...headers, 'login-customer-id': fallbackMcc };
        const responseRetry = await axios.post(url, payload, {
          headers: headersRetry,
          validateStatus: () => true
        });
        code = responseRetry.status;
        body = typeof responseRetry.data === 'string' ? responseRetry.data : JSON.stringify(responseRetry.data);
      }
    } catch (err) {
      task_logger?.warn(`searchStream exception for ${customerId}: ${err.message}`);
      continue;
    }

    if (code < 200 || code >= 300) {
      task_logger?.warn(`searchStream failed for ${customerId} (HTTP ${code}): ${safeTruncate_(body, 1000)}`);
      task_logger?.error(`[GAQL Error] Query: ${gaql}`);
      task_logger?.error(`[GAQL Error] Response: ${body}`);
      task_logger?.error(`[GAQL Error] Headers: ${JSON.stringify(headers)}`);
      throw new Error(`GAQL query failed for ${customerId} with HTTP ${code}: ${safeTruncate_(body, 200)}`);
    }

    const rows = parseSearchStreamMinimal_(body);

    for (const r of rows) {
      const rawRowObj = {};
      for (const f of fieldsForQuery) {
        rawRowObj[f] = getByPath_(r, f);
      }

      const finalRowObj = {};

      const techToFriendlyMap = {};
      for (const friendly in UI_TO_GAQL_MAP) {
        techToFriendlyMap[UI_TO_GAQL_MAP[friendly]] = friendly;
      }

      for (const techField in rawRowObj) {
        if (!MICROS_PROCESSING_MAP.hasOwnProperty(techField)) {
          const friendlyName = techToFriendlyMap[techField] || techField;
          finalRowObj[friendlyName] = rawRowObj[techField];
        }
      }

      for (const microsField in MICROS_PROCESSING_MAP) {
        if (rawRowObj.hasOwnProperty(microsField)) {
          const friendlyName = MICROS_PROCESSING_MAP[microsField];
          const microsValue = Number(rawRowObj[microsField]) || 0;
          finalRowObj[friendlyName] = microsValue / 1e6;
        }
      }

      const clicks = Number(finalRowObj['Lượt nhấp'] || 0);
      const conversions = Number(finalRowObj['Lượt chuyển đổi'] || 0);
      const allConversions = Number(finalRowObj['Tất cả CĐ'] || 0);

      if (allFriendlyNames.includes('Tỷ lệ chuyển đổi')) {
        finalRowObj['Tỷ lệ chuyển đổi'] = (clicks > 0) ? (conversions / clicks) : 0;
      }
      if (allFriendlyNames.includes('Tỷ lệ tất cả CĐ')) {
        finalRowObj['Tỷ lệ tất cả CĐ'] = (clicks > 0) ? (allConversions / clicks) : 0;
      }

      finalRowObj['account_id'] = customerId;
      finalRowObj['account_name'] = String(acc?.name || '');

      dataToWrite.push(finalRowObj);
    }
  }

  return { dataToWrite, headers: outputHeaders };
}

/**
 * Refresh Google Access Token
 * @param {string} refreshToken
 * @returns {Promise<Object>}
 */
export async function refreshGoogleToken(refreshToken) {
  const url = 'https://oauth2.googleapis.com/token';
  const payload = {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  };

  try {
    const response = await axios.post(url, payload);
    // If Google doesn't return a new refresh_token, keep the current one
    if (!response.data.refresh_token) {
      response.data.refresh_token = refreshToken;
    }
    return response.data;
  } catch (error) {
    console.error('[refreshGoogleToken] Error:', error.response?.data || error.message);
    throw error;
  }
}

