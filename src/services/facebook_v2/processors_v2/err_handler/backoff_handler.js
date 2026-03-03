/**
 * Enhanced Backoff Logic
 * Analyze individual responses for rate limit errors và backoff accordingly
 */

import { FacebookErrorHandler, FacebookErrorType } from './facebook_error_handler.js';

/**
 * Handler để analyze responses và thực hiện intelligent backoff.
 * Combines summary-based backoff (from batch API) với per-response error analysis.
 */
class EnhancedBackoffHandler {
    static MAX_BACKOFF_SECONDS = 660; // 11 minutes
    static PLUS_BACKOFF_SEC = 5; // Extra buffer time

    /**
     * @param {Object} reporter - FacebookAdsBaseReporter instance (để access _reportProgress)
     */
    constructor(reporter) {
        this.reporter = reporter;
    }

    /**
     * Analyze tất cả responses và summary để quyết định backoff.
     * 
     * @param {Array} responses - List of response objects từ batch API
     * @param {Object} summary - Summary dict từ batch API (optional)
     * @returns {number} Total backoff seconds performed
     * @throws {Error} Nếu backoff time quá MAX_BACKOFF_SECONDS
     */
    async analyzeAndBackoff(responses, summary = null) {
        // 1. Analyze individual responses for rate limit errors
        const responseBackoff = this._analyzeResponseErrors(responses);

        // 2. Analyze summary from batch API (if available)
        const summaryBackoff = summary
            ? this._calculateBackoffFromSummary(summary)
            : {
                shouldBackoff: false,
                backoffSeconds: 0,
                reason: null
            };

        // 3. Combine: Take the MAXIMUM backoff needed
        const shouldBackoff = responseBackoff.shouldBackoff || summaryBackoff.shouldBackoff;

        if (!shouldBackoff) {
            return 0;
        }

        const backoffSeconds = Math.max(
            responseBackoff.backoffSeconds || 0,
            summaryBackoff.backoffSeconds || 0
        );

        // Combine reasons
        const reasons = [];
        if (responseBackoff.reason) {
            reasons.push(responseBackoff.reason);
        }
        if (summaryBackoff.reason) {
            reasons.push(summaryBackoff.reason);
        }

        const reason = reasons.join(' + ');

        // 4. Check if backoff is too long
        if (backoffSeconds > EnhancedBackoffHandler.MAX_BACKOFF_SECONDS) {
            const errorMsg =
                `Rate limit backoff quá lâu (${backoffSeconds}s > ${EnhancedBackoffHandler.MAX_BACKOFF_SECONDS}s). ` +
                `Lý do: ${reason}`;

            console.error(errorMsg);
            this.reporter._reportProgress(errorMsg);
            throw new Error(errorMsg);
        }

        // 5. Perform backoff
        const totalBackoff = backoffSeconds + EnhancedBackoffHandler.PLUS_BACKOFF_SEC;

        console.warn(`⚠ Rate limit detected. Chờ ${totalBackoff}s. Lý do: ${reason}`);
        this.reporter._reportProgress(
            `⚠ Rate limit detected. Chờ ${totalBackoff}s. Lý do: ${reason}`
        );

        await new Promise(resolve => setTimeout(resolve, totalBackoff * 1000));

        console.info('✓ Backoff hoàn tất, tiếp tục xử lý.');
        this.reporter._reportProgress('✓ Backoff hoàn tất, tiếp tục xử lý.');

        return totalBackoff;
    }

    /**
     * Scan through responses để tìm rate limit errors.
     * 
     * @param {Array} responses - List of response objects
     * @returns {Object} Backoff info
     */
    _analyzeResponseErrors(responses) {
        let maxBackoff = 0;
        const rateLimitErrors = [];

        for (const response of responses) {
            // Skip successful responses
            if (response.status_code === 200) {
                continue;
            }

            // Get error data
            const errorData = response.error || {};

            if (!errorData || Object.keys(errorData).length === 0) {
                continue;
            }

            // Analyze error
            const errorInfo = FacebookErrorHandler.analyzeError(errorData);

            // Check if it's a rate limit error
            if (errorInfo.errorType === FacebookErrorType.RATE_LIMIT) {
                const backoffTime = errorInfo.backoffSeconds || 0;

                if (backoffTime > maxBackoff) {
                    maxBackoff = backoffTime;
                }

                rateLimitErrors.push({
                    url: response.original_url || 'unknown',
                    errorCode: errorInfo.errorCode,
                    errorSubcode: errorInfo.errorSubcode,
                    rateLimitType: errorInfo.rateLimitType,
                    backoffSeconds: backoffTime
                });

                console.warn(
                    `  Rate limit in response: ${errorInfo.rateLimitType} ` +
                    `(Code: ${errorInfo.errorCode}, ` +
                    `Subcode: ${errorInfo.errorSubcode}, ` +
                    `Backoff: ${backoffTime}s)`
                );
            }
        }

        // Build reason
        let reason = null;
        if (rateLimitErrors.length > 0) {
            // Group by type
            const types = {};
            for (const err of rateLimitErrors) {
                const rateType = err.rateLimitType;
                types[rateType] = (types[rateType] || 0) + 1;
            }

            const typeSummary = Object.entries(types)
                .map(([rtype, count]) => `${count}x ${rtype}`)
                .join(', ');

            reason = `Response errors: ${typeSummary}`;
        }

        return {
            shouldBackoff: maxBackoff > 0,
            backoffSeconds: maxBackoff,
            reason: reason,
            rateLimitErrors: rateLimitErrors
        };
    }

    /**
     * Calculate backoff từ summary (original logic).
     * 
     * @param {Object} summary - Summary from batch API
     * @returns {Object} Backoff info
     */
    _calculateBackoffFromSummary(summary) {
        if (!summary || !summary.rate_limits) {
            return { shouldBackoff: false, backoffSeconds: 0, reason: null };
        }

        const rateLimits = summary.rate_limits;
        let maxBackoffSeconds = 0;
        let backoffReason = null;

        // 1. Check app-level usage
        const appUsage = rateLimits.app_usage_pct || 0;
        if (appUsage >= 95) {
            maxBackoffSeconds = Math.max(maxBackoffSeconds, 300); // 5 minutes
            backoffReason = `App usage cao: ${appUsage}%`;
        } else if (appUsage >= 75) {
            maxBackoffSeconds = Math.max(maxBackoffSeconds, 60); // 1 minute
            backoffReason = `App usage vừa phải: ${appUsage}%`;
        }

        // 2. Check account-level limits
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

            // ETA from business use cases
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
}

// Export
export { EnhancedBackoffHandler };