/**
 * Facebook Batch Reporter - Base Class
 * Xử lý batch requests đến Facebook Graph API với rate limit backoff thông minh
 */

import axios from 'axios';
import { EnhancedBackoffHandler } from './err_handler/backoff_handler.js';
import { CONVERSION_METRICS_MAP, EFFECTIVE_STATUS_FILTERS, FACEBOOK_REPORT_TEMPLATES_STRUCTURE } from '../constants.js';
import { configDotenv } from 'dotenv';
configDotenv();
/**
 * Base class cho việc lấy dữ liệu từ Facebook Graph API sử dụng batch requests.
 * Hỗ trợ rate limit backoff, retry logic, và pagination.
 */
class FacebookAdsBaseReporter {
    // Constants
    static API_VERSION = 'v24.0';
    static BATCH_API_URL = process.env.FACEBOOK_BATCH_API_URL || 'http://facebook_batch_request_server:8010/batch'; // FastAPI endpoint

    static MAX_BACKOFF_SECONDS = 360; // 6 phút
    static DEFAULT_BATCH_SIZE = 20;
    static DEFAULT_SLEEP_TIME = 10; // seconds
    static MAX_RETRIES = 3;
    static MAX_PAGES_PER_RETRY = 10;
    static PLUS_BACKOFF_SEC = 3; // Thời gian đệm thêm khi backoff

    /**
     * Khởi tạo Facebook Batch Reporter.
     * 
     * @param {string} accessToken - Facebook access token
     * @param {string} apiVersion - Facebook API version (default: v24.0)
     * @param {string} batchApiUrl - URL của FastAPI batch endpoint
     * @param {string} email - Email để tracking (optional)
     * @param {Function} task_logger - Callback function để report progress (optional)
     */
    constructor({
        accessToken,
        apiVersion = FacebookAdsBaseReporter.API_VERSION,
        batchApiUrl = FacebookAdsBaseReporter.BATCH_API_URL,
        email = null,
        task_logger = null,
    }) {
        this.accessToken = accessToken;
        this.apiVersion = apiVersion;
        this.batchApiUrl = batchApiUrl;
        this.email = email || 'unknown@example.com';
        this.task_logger = task_logger;

        this.summaries = [];
        this.batchCount = 0;
        this.totalBackoffSec = 0;

        // Stats
        this.totalRowsWritten = 0;
        this.requestCount = 0;

        this.backoffHandler = new EnhancedBackoffHandler(this);
    }

    /**
     * Report progress nếu có callback
     * @param {string} message - Progress message
     */
    _reportProgress(message, percentage = null) {
        if (this.task_logger) {
            this.task_logger.info(message);
        }

        // Log with job_id prefix if available
        console.info(`${message}`);
    }

    // ==================== RATE LIMIT BACKOFF ====================

    /**
     * Tính toán thời gian backoff dựa trên rate limit info.
     * 
     * @param {Object} rateLimitSummary - Summary từ batch API
     * @returns {Object} Backoff info
     */
    _calculateBackoffTime(rateLimitSummary) {
        if (!rateLimitSummary || !rateLimitSummary.rate_limits) {
            return { shouldBackoff: false, backoffSeconds: 0, reason: null };
        }

        const rateLimits = rateLimitSummary.rate_limits;
        let maxBackoffSeconds = 0;
        let backoffReason = null;

        // 1. Kiểm tra app-level usage
        const appUsage = rateLimits.app_usage_pct || 0;
        if (appUsage >= 95) {
            maxBackoffSeconds = Math.max(maxBackoffSeconds, 300); // 5 phút
            backoffReason = `App usage cao: ${appUsage}%`;
        } else if (appUsage >= 75) {
            maxBackoffSeconds = Math.max(maxBackoffSeconds, 60); // 1 phút
            backoffReason = `App usage vừa phải: ${appUsage}%`;
        }

        // 2. Kiểm tra account-level limits
        const accountDetails = rateLimits.account_details || [];
        for (const account of accountDetails) {
            // Insights usage
            const insightsUsage = account.insights_usage_pct || 0;
            if (insightsUsage >= 95) {
                maxBackoffSeconds = Math.max(maxBackoffSeconds, 300);
                backoffReason = `Account ${account.account_id} insights usage cao: ${insightsUsage}%`;
            } else if (insightsUsage >= 75) {
                maxBackoffSeconds = Math.max(maxBackoffSeconds, 60);
                backoffReason = `Account ${account.account_id} insights usage vừa: ${insightsUsage}%`;
            }

            // ETA từ business use cases
            const eta = account.eta_seconds || 0;
            if (eta > maxBackoffSeconds) {
                maxBackoffSeconds = eta;
                backoffReason = `Account ${account.account_id} yêu cầu chờ ${eta}s`;
            }
        }

        return {
            shouldBackoff: maxBackoffSeconds > 0,
            backoffSeconds: maxBackoffSeconds,
            reason: backoffReason
        };
    }

    /**
     * Thực hiện backoff nếu cần, throw error nếu quá lâu
     * @param {Object} summary - Summary từ batch API
     */
    async _performBackoffIfNeeded(summary) {
        const backoffInfo = this._calculateBackoffTime(summary);

        if (!backoffInfo.shouldBackoff) {
            return;
        }

        if (backoffInfo.backoffSeconds > FacebookAdsBaseReporter.MAX_BACKOFF_SECONDS) {
            const errorMsg =
                `Rate limit backoff quá lâu (${backoffInfo.backoffSeconds}s > ${FacebookAdsBaseReporter.MAX_BACKOFF_SECONDS}s). ` +
                `Lý do: ${backoffInfo.reason}`;

            console.error(errorMsg);
            this._reportProgress(errorMsg);
            throw new Error(errorMsg);
        }

        console.warn(`⚠ Rate limit detected. Chờ ${backoffInfo.backoffSeconds}s. Lý do: ${backoffInfo.reason}`);
        this._reportProgress(`⚠ Rate limit detected. Chờ ${backoffInfo.backoffSeconds}s. Lý do: ${backoffInfo.reason}`);

        await new Promise(resolve => setTimeout(resolve, (backoffInfo.backoffSeconds + FacebookAdsBaseReporter.PLUS_BACKOFF_SEC) * 1000));

        console.info('✓ Backoff hoàn tất, tiếp tục xử lý.');
        this._reportProgress('✓ Backoff hoàn tất, tiếp tục xử lý.');
    }

    // ==================== BATCH API CALLS ====================

    /**
     * Gửi batch request đến FastAPI endpoint.
     * 
     * @param {Array<string>} relativeUrls - Array of relative URLs
     * @param {string} requestId - Request ID (optional)
     * @returns {Promise<Object>} Response data
     */
    async _sendBatchRequest(relativeUrls, requestId = null) {
        console.log(relativeUrls);

        if (!requestId) {
            requestId = `req_${Date.now()}`;
        }

        const payload = {
            access_token: this.accessToken,
            relative_urls: relativeUrls,
            email: this.email
        };

        try {
            const response = await axios.post(this.batchApiUrl, payload, {
                timeout: 180000 // 3 minutes
            });

            const data = response.data;
            this.batchCount += 1;
            this.requestCount += relativeUrls.length;

            return data;

        } catch (error) {
            console.error(`Batch request failed: ${error}`);
            throw error;
        }
    }

    /**
     * Gửi một batch với retry logic.
     * 
     * @param {Array<string>} urlsForBatch - URLs for this batch
     * @param {Array<Object>} batchMetadata - Metadata for each URL
     * @param {number} batchNumber - Batch number
     * @param {number} waveNumber - Wave number
     * @returns {Promise<Array<Object>>} Responses with metadata
     */
    async _executeSingleBatch(urlsForBatch, batchMetadata, batchNumber, waveNumber) {
        for (let attempt = 1; attempt <= FacebookAdsBaseReporter.MAX_RETRIES; attempt++) {
            try {
                console.info(`  → Gửi batch ${batchNumber} (${urlsForBatch.length} requests)...`);

                const responseJson = await this._sendBatchRequest(urlsForBatch);

                if (!responseJson || !responseJson.results) {
                    throw new Error('Invalid response from batch server.');
                }

                // Attach metadata vào từng response
                const responsesWithMetadata = responseJson.results.map(res => {
                    const idx = res.request_index;
                    return {
                        ...res,
                        metadata: batchMetadata[idx].metadata,
                        original_url: batchMetadata[idx].url
                    };
                });

                console.info(`  ✓ Batch ${batchNumber} thành công.`);

                if (responseJson.summary) {
                    const summaryWithTime = {
                        ...responseJson.summary,
                        timestamp: new Date().toISOString()
                    };
                    this.summaries.push(summaryWithTime);
                }

                if (this.backoffHandler) {
                    console.log('Tồn tại summary: ', responseJson);
                    this.totalBackoffSec += await this.backoffHandler.analyzeAndBackoff(
                        responsesWithMetadata,
                        responseJson.summary
                    );
                } else {
                    // Fallback to old logic
                    if (responseJson.summary) {
                        console.log('Tồn tại summary: ', responseJson.summary);
                        await this._performBackoffIfNeeded(responseJson.summary);
                    }
                }

                return responsesWithMetadata;

            } catch (error) {
                console.warn(`  ✗ Batch ${batchNumber} lỗi (lần ${attempt}/${FacebookAdsBaseReporter.MAX_RETRIES}): ${error.message}`);

                if (attempt >= FacebookAdsBaseReporter.MAX_RETRIES) {
                    throw new Error(`Batch ${batchNumber} thất bại sau ${FacebookAdsBaseReporter.MAX_RETRIES} lần thử: ${error.message}`);
                }

                // Exponential backoff
                const sleepTime = Math.pow(2, attempt) * 2;
                console.info(`  ⏳ Chờ ${sleepTime}s trước khi retry...`);
                await new Promise(resolve => setTimeout(resolve, sleepTime * 1000));
            }
        }
    }

    /**
     * Xử lý một wave (nhiều batches).
     * 
     * @param {Array<Object>} requestsForWave - Requests for this wave
     * @param {number} batchSize - Batch size
     * @param {number} sleepTime - Sleep time between batches (seconds)
     * @param {number} waveNumber - Wave number
     * @returns {Promise<Array<Object>>} All responses from wave
     */
    async _executeWave(requestsForWave, batchSize, sleepTime, waveNumber) {
        const allResponses = [];
        const batchCount = Math.ceil(requestsForWave.length / batchSize);

        console.info(`\n===== SÓNG ${waveNumber}: ${requestsForWave.length} requests, ${batchCount} batches =====`);

        for (let i = 0; i < requestsForWave.length; i += batchSize) {
            const batchSlice = requestsForWave.slice(i, i + batchSize);
            const urlsForBatch = batchSlice.map(req => req.url);
            const batchNumber = Math.floor(i / batchSize) + 1;

            const batchResponses = await this._executeSingleBatch(
                urlsForBatch,
                batchSlice,
                batchNumber,
                waveNumber
            );

            allResponses.push(...batchResponses);

            // Sleep giữa các batches (trừ batch cuối)
            if (i + batchSize < requestsForWave.length) {
                await new Promise(resolve => setTimeout(resolve, sleepTime * 1000));
            }
        }

        return allResponses;
    }

    // ==================== HELPER FUNCTIONS ====================

    /**
     * Chuyển đổi absolute URL thành relative URL
     * @param {string} absoluteUrl - Absolute URL
     * @returns {string} Relative URL
     */
    static _getRelativeUrl(absoluteUrl) {
        if (!absoluteUrl) {
            return '';
        }

        try {
            const url = new URL(absoluteUrl);

            // Remove version prefix
            let path = url.pathname;
            const versions = ['v24.0', 'v23.0', 'v25.0'];
            for (const version of versions) {
                path = path.replace(`/${version}/`, '');
            }

            // Remove access_token from query
            const params = new URLSearchParams(url.search);
            params.delete('access_token');

            const relativeUrl = path.replace(/^\//, ''); // Remove leading slash

            if (params.toString()) {
                return `${relativeUrl}?${params.toString()}`;
            }

            return relativeUrl;

        } catch (error) {
            console.warn(`Cannot parse URL: ${absoluteUrl}. Error: ${error.message}`);
            return absoluteUrl;
        }
    }

    /**
     * Chia list thành các chunks nhỏ hơn
     * @param {Array} lst - List to chunk
     * @param {number} chunkSize - Chunk size
     * @returns {Generator} Generator of chunks
     */
    static *_chunkList(lst, chunkSize) {
        for (let i = 0; i < lst.length; i += chunkSize) {
            yield lst.slice(i, i + chunkSize);
        }
    }

    /**
     * Chia khoảng thời gian thành các chunks theo tháng.
     * Có thể chia nhỏ tháng thành nhiều phần nếu factor > 1.
     * 
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate - YYYY-MM-DD
     * @param {number} factor - Hệ số chia nhỏ (mặc định 1 = không chia nhỏ)
     * @returns {Array<Object>} List of {start, end}
     */
    static _generateMonthlyDateChunks(startDate, endDate, factor = 1) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        const chunks = [];
        let currentStart = new Date(start);

        while (currentStart <= end) {
            // Calculate end of month
            const currentMonth = currentStart.getUTCMonth();
            const currentYear = currentStart.getUTCFullYear();

            let nextMonth;
            if (currentMonth === 11) {
                nextMonth = new Date(Date.UTC(currentYear + 1, 0, 1));
            } else {
                nextMonth = new Date(Date.UTC(currentYear, currentMonth + 1, 1));
            }

            // Last day of current month
            let monthChunkEnd = new Date(nextMonth);
            monthChunkEnd.setUTCDate(monthChunkEnd.getUTCDate() - 1);

            if (monthChunkEnd > end) {
                monthChunkEnd = new Date(end);
            }

            // Calculate days in chunk
            const daysInChunk = Math.floor((monthChunkEnd - currentStart) / (1000 * 60 * 60 * 24)) + 1;

            // Kiểm tra xem liệu số ngày có đủ để chia cho factor không
            let currentFactor = factor;
            if (daysInChunk < currentFactor) {
                currentFactor = daysInChunk;
            }

            if (currentFactor > 1 && daysInChunk > 1) {
                // Split month into sub-chunks
                const subChunkDays = Math.ceil(daysInChunk / currentFactor);

                let tempStart = new Date(currentStart);
                while (tempStart <= monthChunkEnd) {
                    let tempEnd = new Date(tempStart);
                    tempEnd.setUTCDate(tempEnd.getUTCDate() + subChunkDays - 1);

                    if (tempEnd > monthChunkEnd) {
                        tempEnd = new Date(monthChunkEnd);
                    }

                    chunks.push({
                        start: tempStart.toISOString().split('T')[0],
                        end: tempEnd.toISOString().split('T')[0]
                    });

                    tempStart = new Date(tempEnd);
                    tempStart.setUTCDate(tempStart.getUTCDate() + 1);
                }
            } else {
                // Keep as is
                chunks.push({
                    start: currentStart.toISOString().split('T')[0],
                    end: monthChunkEnd.toISOString().split('T')[0]
                });
            }

            // Move to next month
            currentStart = new Date(nextMonth);
        }

        return chunks;
    }

    /**
     * Giảm time range trong URL khi gặp lỗi "reduce the amount of data"
     * @param {string} url - Original URL
     * @param {number} reductionFactor - Factor to reduce by
     * @returns {Object} {urls: Array, dateChunks: Array}
     */
    static _reduceTimeRangeInUrl(url, reductionFactor = 2) {
        try {
            // Q = Quote Pattern: Bắt dấu nháy đơn ('), kép ("), hoặc encoded (%27, %22) hoặc không có gì
            const Q = String.raw`(?:['\"]|%27|%22)?`;

            // Regex to match time_range with since/until dates
            const regex = new RegExp(
                String.raw`time_range(?:[=\(]|%28)(?:%7B|\{).*?` +
                String.raw`${Q}since${Q}(?:%3A|:)\s*${Q}(\d{4}-\d{2}-\d{2})${Q}` +
                String.raw`.*?(?:%2C|,).*?` +
                String.raw`${Q}until${Q}(?:%3A|:)\s*${Q}(\d{4}-\d{2}-\d{2})${Q}` +
                String.raw`.*?(?:%7D|\})(?:\)|%29)?`,
                'i'
            );

            const match = url.match(regex);

            if (!match) {
                console.warn(`Cannot parse time_range from URL: ${url.substring(0, 100)}...`);
                return { urls: [url], dateChunks: [] };
            }

            const originalMatchString = match[0];
            const startDateStr = match[1];
            const endDateStr = match[2];

            const startDate = new Date(startDateStr);
            const endDate = new Date(endDateStr);

            // Calculate total days
            const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

            // Cannot reduce further if only 1 day
            if (totalDays <= 1) {
                console.warn('Time range is already 1 day, cannot reduce further.');
                return {
                    urls: [url],
                    dateChunks: [{ start: startDateStr, end: endDateStr }]
                };
            }

            const chunkDays = Math.max(1, Math.floor(totalDays / reductionFactor));

            console.info(`  -> Chia time range: ${totalDays} ngày thành ${reductionFactor} chunks (~${chunkDays} ngày/chunk)`);

            // Create chunks
            const chunks = [];
            let currentStart = new Date(startDate);

            while (currentStart <= endDate) {
                let currentEnd = new Date(currentStart);
                currentEnd.setDate(currentEnd.getDate() + chunkDays - 1);

                // Ensure last chunk doesn't exceed end date
                if (currentEnd > endDate || new Date(currentEnd.getTime() + 24 * 60 * 60 * 1000) > endDate) {
                    currentEnd = new Date(endDate);
                }

                chunks.push({
                    start: currentStart.toISOString().split('T')[0],
                    end: currentEnd.toISOString().split('T')[0]
                });

                currentStart = new Date(currentEnd);
                currentStart.setDate(currentStart.getDate() + 1);
            }

            // Create URLs for each chunk
            const urls = chunks.map(chunk => {
                let newSegment = originalMatchString;
                newSegment = newSegment.replace(startDateStr, chunk.start);
                newSegment = newSegment.replace(endDateStr, chunk.end);

                return url.replace(originalMatchString, newSegment);
            });

            return { urls, dateChunks: chunks };

        } catch (error) {
            console.error(`Error reducing time range: ${error.message}`);
            return { urls: [url], dateChunks: [] };
        }
    }

    /**
     * Tìm kiếm config của template dựa trên tên
     * @param {string} name - Template name
     * @returns {Object|null} Template config
     */
    static getFacebookTemplateConfigByName(name) {
        if (!FACEBOOK_REPORT_TEMPLATES_STRUCTURE || !Array.isArray(FACEBOOK_REPORT_TEMPLATES_STRUCTURE)) {
            return null;
        }

        for (const group of FACEBOOK_REPORT_TEMPLATES_STRUCTURE) {
            const templates = group.templates;

            if (templates && Array.isArray(templates)) {
                for (const t of templates) {
                    if (t.name === name) {
                        return t.config;
                    }
                }
            }
        }

        return null;
    }

    /**
     * Lấy danh sách các Page mà user có quyền truy cập
     * @returns {Promise<Object>} Map từ Page ID -> Page Name
     */
    async getAccessiblePageMap() {
        const url = `https://graph.facebook.com/${this.apiVersion}/me/accounts`;

        const params = {
            fields: 'id,name',
            limit: 50,
            access_token: this.accessToken
        };

        try {
            const response = await axios.get(url, { params });
            const dataJson = response.data;
            const pageMap = {};

            if (dataJson.data) {
                for (const page of dataJson.data) {
                    const pageId = page.id;
                    const pageName = page.name;

                    if (pageId && pageName) {
                        pageMap[pageId] = pageName;
                    }
                }
            }

            return pageMap;

        } catch (error) {
            console.error(`Không thể lấy danh sách Page. Báo cáo có thể thiếu Tên Page. Lỗi: ${error.message}`);
            return {};
        }
    }

    /**
     * Helper để lấy value từ list các actions dựa trên action_type
     * @param {Array} dataList - List of action objects
     * @param {string} actionType - Action type to find
     * @returns {number} Value
     */
    _extractValueFromList(dataList, actionType) {
        if (!Array.isArray(dataList)) {
            return 0.0;
        }

        const item = dataList.find(x => x.action_type === actionType);
        return item ? parseFloat(item.value || 0) : 0.0;
    }

    /**
     * Flatten các action metrics phức tạp (Video, Actions, Cost, etc.)
     * Logic dựa trên CONVERSION_METRICS_MAP.
     * 
     * @param {Object} row - Data row
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Object} Flattened row
     */
    _flattenActionMetrics(row, selectedFields) {
        const newRow = { ...row };

        for (const [friendlyName, metricInfo] of Object.entries(CONVERSION_METRICS_MAP)) {
            // 1. Chỉ xử lý nếu người dùng chọn
            if (!selectedFields.includes(friendlyName)) {
                continue;
            }

            const apiField = metricInfo.api_field;
            const parentField = metricInfo.parent_field;
            const targetActionType = metricInfo.action_type;

            let value = 0.0;

            // TRƯỜNG HỢP 1: Cấu hình rõ ràng action_type trong MAP
            if (parentField && targetActionType) {
                const dataList = row[parentField] || [];
                value = this._extractValueFromList(dataList, targetActionType);
            }
            // TRƯỜNG HỢP 2: Parse từ api_field có dấu ":"
            else if (apiField && apiField.includes(':')) {
                const parts = apiField.split(':');
                if (parts.length === 2) {
                    const pField = parts[0];
                    const aType = parts[1];

                    const dataList = row[pField] || [];
                    value = this._extractValueFromList(dataList, aType);
                }
            }
            // TRƯỜNG HỢP 3: Special Case cho purchase_roas
            else if (apiField === 'purchase_roas') {
                const dataList = row.purchase_roas || [];
                value = this._extractValueFromList(dataList, 'omni_purchase');
            }
            // TRƯỜNG HỢP 4: Giá trị trực tiếp (Scalar value)
            else if (apiField) {
                const rawVal = row[apiField] || 0;
                try {
                    value = parseFloat(rawVal);
                } catch (error) {
                    value = 0.0;
                }
            }

            // Gán giá trị vào row mới
            newRow[friendlyName] = value;
        }

        // Cleanup: Xóa các trường list gốc
        const technicalFieldsToRemove = new Set([
            'actions', 'action_values', 'cost_per_action_type', 'purchase_roas',
            'video_p25_watched_actions', 'video_p50_watched_actions',
            'video_p75_watched_actions', 'video_p95_watched_actions',
            'video_p100_watched_actions', 'video_30_sec_watched_actions',
            'video_avg_time_watched_actions', 'video_play_actions',
            'video_thruplay_watched_actions', 'cost_per_thruplay',
            'outbound_clicks', 'outbound_clicks_ctr', 'unique_outbound_clicks'
        ]);

        for (const field of technicalFieldsToRemove) {
            delete newRow[field];
        }

        return newRow;
    }
}

export { FacebookAdsBaseReporter };