/**
 * Facebook Breakdown Reporter
 * Lấy dữ liệu breakdown theo dimensions từ Facebook Graph API.
 * Examples: age, gender, placement, country, region, device, publisher_platform, hourly, etc.
 *
 * Response structure: FLAT (không có nested insights)
 * - Phase 1: /insights với breakdowns param, pagination
 * - Không cần Phase 2 (metadata) vì breakdown fields đã có sẵn trong response
 */

import { FacebookAdsBaseReporter } from './base_reporter.js';
import { CONVERSION_METRICS_MAP } from '../constants.js';

class FacebookBreakdownReporter extends FacebookAdsBaseReporter {
    constructor(options) {
        super(options);
    }

    // ==================== URL BUILDER ====================

    /**
     * Tạo URL cho breakdown report.
     *
     * Breakdown response là PHẲNG (flat):
     * - Gọi trực tiếp /{accountId}/insights với breakdowns param
     * - response.data chứa records đã breakdown (không nested)
     *
     * @param {Object} account - {id, name}
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate - YYYY-MM-DD
     * @param {Object} templateConfig - Template configuration
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {string} Relative URL
     */
    _createBreakdownUrl(account, startDate, endDate, templateConfig, selectedFields) {
        const apiParams = templateConfig.api_params || {};
        const level = apiParams.level || 'ad';
        const breakdowns = apiParams.breakdowns;
        const timeIncrement = apiParams.time_increment;

        if (!breakdowns) {
            throw new Error(`Template config must have 'breakdowns' parameter`);
        }

        // Build fields set
        const fieldsForApi = new Set([
            `${level}_id`,
            `${level}_name`,
            'account_id',
            'account_name',
        ]);

        if (timeIncrement !== undefined) {
            fieldsForApi.add('date_start');
            fieldsForApi.add('date_stop');
        }

        // Process selected fields
        for (const field of selectedFields) {
            if (field in CONVERSION_METRICS_MAP) {
                const metricInfo = CONVERSION_METRICS_MAP[field];
                const apiField = metricInfo.api_field || '';
                const parentField = metricInfo.parent_field;

                if (apiField.startsWith('actions:') || apiField === 'actions') {
                    fieldsForApi.add('actions');
                } else if (apiField.startsWith('action_values:')) {
                    fieldsForApi.add('action_values');
                } else if (apiField.startsWith('cost_per_action_type:')) {
                    fieldsForApi.add('cost_per_action_type');
                } else if (apiField === 'purchase_roas') {
                    fieldsForApi.add('purchase_roas');
                } else if (parentField) {
                    fieldsForApi.add(parentField);
                } else if (apiField) {
                    fieldsForApi.add(apiField);
                }
            } else if (templateConfig.insight_fields && templateConfig.insight_fields.includes(field)) {
                fieldsForApi.add(field);
            }
        }

        // Format breakdowns param
        const breakdownsParam = Array.isArray(breakdowns) ? breakdowns.join(',') : breakdowns;

        // Build params
        const params = new URLSearchParams();
        params.set('level', level);
        params.set('breakdowns', breakdownsParam);
        params.set('fields', Array.from(fieldsForApi).join(','));
        params.set('time_range', JSON.stringify({ since: startDate, until: endDate }));
        params.set('use_account_attribution_setting', 'true');
        params.set('limit', '200');

        if (timeIncrement !== undefined) {
            params.set('time_increment', timeIncrement);
        }

        const url = `${account.id}/insights?${params.toString()}`;
        return url;
    }

    // ==================== REQUEST PREPARATION ====================

    /**
     * Chuẩn bị tất cả requests ban đầu (1 request per account).
     *
     * @param {Array<Object>} accountsToProcess
     * @param {string} startDate
     * @param {string} endDate
     * @param {Object} templateConfig
     * @param {Array<string>} selectedFields
     * @returns {Array<Object>} Requests
     */
    _prepareInitialRequests(accountsToProcess, startDate, endDate, templateConfig, selectedFields) {
        const allRequests = [];
        const level = templateConfig.api_params.level;

        for (const account of accountsToProcess) {
            const url = this._createBreakdownUrl(account, startDate, endDate, templateConfig, selectedFields);

            allRequests.push({
                url,
                metadata: {
                    account,
                    level,
                    startDate,
                    endDate,
                }
            });
        }

        return allRequests;
    }

    // ==================== RESPONSE PROCESSING ====================

    /**
     * Xử lý response cho breakdown report.
     *
     * Breakdown response structure (FLAT):
     * {
     *   "data": [
     *     {
     *       "campaign_id": "123", "campaign_name": "...",
     *       "age": "18-24",      <- Breakdown dimension
     *       "gender": "male",    <- Breakdown dimension
     *       "spend": "100",
     *       "date_start": "2025-01-01"  <- If time_increment=1
     *     }
     *   ],
     *   "paging": {...}
     * }
     *
     * @param {Object} responseBody
     * @param {Object} requestMetadata
     * @param {Array<string>} selectedFields
     * @returns {Array<Object>} Extracted rows
     */
    _processResponse(responseBody, requestMetadata, selectedFields) {
        const extractedRows = [];
        const insightsData = responseBody.data || [];

        for (const row of insightsData) {
            const finalRow = { ...row };

            // Ensure account info
            finalRow.account_id = requestMetadata.account.id;
            finalRow.account_name = requestMetadata.account.name;

            // Fallback dates from metadata
            if (!finalRow.date_start) finalRow.date_start = requestMetadata.startDate;
            if (!finalRow.date_stop) finalRow.date_stop = requestMetadata.endDate;

            // Special handling for hourly breakdown dimension
            if (finalRow.hourly_stats_aggregated_by_audience_time_zone) {
                finalRow.hour_of_day = finalRow.hourly_stats_aggregated_by_audience_time_zone;
            } else {
                finalRow.hour_of_day = '';
            }

            // Flatten action metrics
            extractedRows.push(this._flattenActionMetrics(finalRow, selectedFields));
        }

        return extractedRows;
    }

    /**
     * Xử lý tất cả responses từ một wave.
     *
     * @param {Array<Object>} allResponses
     * @param {Array<string>} selectedFields
     * @returns {Object} { dataRows, nextWaveRequests, failedRequests }
     */
    _processWaveResponses(allResponses, selectedFields) {
        const dataRows = [];
        const nextWaveRequests = [];
        const failedRequests = [];

        for (const response of allResponses) {
            const requestMetadata = response.metadata;

            // Handle errors
            if (response.status_code !== 200) {
                const errorDetail = response.error || {};

                if (response.status_code === 403) {
                    throw new Error(errorDetail.message || 'Permission denied (403)');
                }

                this._reportProgress(
                    `\n  ✗ Request thất bại:\n` +
                    `     Status Code: ${response.status_code}\n` +
                    `     Error: ${errorDetail.message || 'Unknown error'}`
                );

                failedRequests.push({
                    url: response.original_url,
                    metadata: requestMetadata
                });
                continue;
            }

            const responseBody = response.data;
            if (!responseBody) {
                console.warn('Response có status 200 nhưng không có data');
                continue;
            }

            // Process data
            const rows = this._processResponse(responseBody, requestMetadata, selectedFields);
            dataRows.push(...rows);

            // Handle pagination (top-level only, no nested)
            const nextUrl = responseBody.paging?.next;
            if (nextUrl) {
                nextWaveRequests.push({
                    url: FacebookAdsBaseReporter._getRelativeUrl(nextUrl),
                    metadata: requestMetadata
                });
            }
        }

        return { dataRows, nextWaveRequests, failedRequests };
    }

    /**
     * Retry failed requests.
     *
     * @param {Array<Object>} failedRequests
     * @param {Array<string>} selectedFields
     * @returns {Promise<Array<Object>>} Additional data rows
     */
    async _retryFailedRequests(failedRequests, selectedFields) {
        if (failedRequests.length === 0) {
            return [];
        }

        console.info(`\n===== RETRY ${failedRequests.length} failed requests =====`);
        await new Promise(resolve => setTimeout(resolve, 3000));

        const BATCH_SIZE = 10;
        const MAX_RETRIES = 3;
        const allDataRows = [];

        let queue = failedRequests.map(req => ({
            url: req.url,
            metadata: req.metadata,
            retryCount: 0
        }));

        while (queue.length > 0) {
            const currentBatch = queue.slice(0, BATCH_SIZE);
            queue = queue.slice(BATCH_SIZE);

            const batchUrls = currentBatch.map(item => item.url);
            console.info(`➤ Retry batch: ${currentBatch.length} items, ${queue.length} remaining`);

            try {
                const responseJson = await this._sendBatchRequest(batchUrls);

                if (!responseJson || !responseJson.results) {
                    console.error('Batch request failed in retry');
                    for (const item of currentBatch) {
                        if (item.retryCount < MAX_RETRIES) {
                            item.retryCount += 1;
                            queue.push(item);
                        }
                    }
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    continue;
                }

                for (let i = 0; i < responseJson.results.length; i++) {
                    const result = responseJson.results[i];
                    const queueItem = currentBatch[result.request_index ?? i];

                    if (result.status_code === 200 && result.data) {
                        result.metadata = queueItem.metadata;
                        result.original_url = queueItem.url;

                        const waveResult = this._processWaveResponses([result], selectedFields);
                        allDataRows.push(...waveResult.dataRows);

                        // Handle pagination
                        for (const nextReq of waveResult.nextWaveRequests) {
                            queue.push({ url: nextReq.url, metadata: nextReq.metadata, retryCount: 0 });
                        }
                    } else {
                        if (queueItem.retryCount < MAX_RETRIES) {
                            queueItem.retryCount += 1;
                            queue.push(queueItem);
                        }
                    }
                }

            } catch (error) {
                console.error(`Batch error in retry: ${error.message}`);
                for (const item of currentBatch) {
                    if (item.retryCount < MAX_RETRIES) {
                        item.retryCount += 1;
                        queue.push(item);
                    }
                }
            }

            if (queue.length > 0) {
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }

        console.info(`✓ Retry complete: ${allDataRows.length} rows`);
        return allDataRows;
    }

    // ==================== MAIN FUNCTION ====================

    /**
     * Lấy Breakdown Report data.
     *
     * @param {Array<Object>} accountsToProcess - [{id, name}, ...]
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate - YYYY-MM-DD
     * @param {string} templateName - Template name (must have breakdowns config)
     * @param {Array<string>} selectedFields - Fields to retrieve
     * @returns {Promise<Array<Object>>} List of data rows
     */
    async getReport(accountsToProcess, startDate, endDate, templateName, selectedFields) {
        const templateConfig = FacebookAdsBaseReporter.getFacebookTemplateConfigByName(templateName);

        if (!templateConfig) {
            throw new Error(`Template '${templateName}' not found`);
        }

        if (!templateConfig.api_params?.breakdowns) {
            throw new Error(`Template '${templateName}' must have 'breakdowns' parameter`);
        }

        console.info(`Bắt đầu lấy Breakdown Report: ${startDate} → ${endDate}`);
        console.info(`Template: ${templateName}, Breakdowns: ${JSON.stringify(templateConfig.api_params.breakdowns)}`);
        this._reportProgress('Bắt đầu lấy Breakdown Report...', 5);

        // Prepare initial requests (1 per account)
        const allInitialRequests = this._prepareInitialRequests(
            accountsToProcess, startDate, endDate, templateConfig, selectedFields
        );

        console.info(`✓ Đã chuẩn bị ${allInitialRequests.length} requests ban đầu.`);
        this._reportProgress(`Đã chuẩn bị ${allInitialRequests.length} requests`, 10);

        // Process wave-by-wave with pagination
        let requestsForCurrentWave = allInitialRequests;
        let waveCount = 1;
        const allDataRows = [];
        const allFailedRequests = [];

        while (requestsForCurrentWave.length > 0) {
            this._reportProgress(`Đang xử lý đợt ${waveCount}...`, Math.min(20 + waveCount * 10, 85));

            const allResponsesForWave = await this._executeWave(
                requestsForCurrentWave,
                FacebookAdsBaseReporter.DEFAULT_BATCH_SIZE,
                FacebookAdsBaseReporter.DEFAULT_SLEEP_TIME,
                waveCount
            );

            const waveResult = this._processWaveResponses(allResponsesForWave, selectedFields);

            allDataRows.push(...waveResult.dataRows);
            allFailedRequests.push(...waveResult.failedRequests);

            console.info(`--> Đợt ${waveCount}: ${waveResult.dataRows.length} dòng.`);

            requestsForCurrentWave = waveResult.nextWaveRequests;
            waveCount += 1;
        }

        // Retry failed requests
        if (allFailedRequests.length > 0) {
            console.info(`\n⚠ Có ${allFailedRequests.length} requests thất bại. Bắt đầu retry...`);
            const retryRows = await this._retryFailedRequests(allFailedRequests, selectedFields);
            allDataRows.push(...retryRows);
            console.info(`✓ Retry đã thêm ${retryRows.length} rows`);
        }


        const filteredDataRows = allDataRows.map(row => {
            const filtered = {};
            for (const key of Object.keys(row)) {
                if (selectedFields.includes(key)) {
                    filtered[key] = row[key];
                }
            }
            return filtered;
        });

        console.info(`✓ Hoàn thành: ${allDataRows.length} rows`);
        this._reportProgress('Hoàn thành!', 100);



        return filteredDataRows;
    }
}

export { FacebookBreakdownReporter };
