/**
 * Facebook API Error Handler
 * Xử lý và classify errors từ Facebook Graph API với rate limit detection
 */

/**
 * Classification of Facebook API errors
 */
const FacebookErrorType = {
    RATE_LIMIT: 'rate_limit',
    PERMISSION: 'permission',
    INVALID_REQUEST: 'invalid_request',
    SERVER_ERROR: 'server_error',
    TEMPORARY: 'temporary',
    UNKNOWN: 'unknown'
};

/**
 * Handler để detect và classify Facebook API errors
 */
class FacebookErrorHandler {
    // Rate limit error codes
    static RATE_LIMIT_CODES = {
        4: 'App rate limit',
        17: 'User rate limit',
        32: 'Page rate limit',
        613: 'Custom rate limit',
        80000: 'Ads Insights rate limit',
        80001: 'Page (System User token) rate limit',
        80002: 'Instagram rate limit',
        80003: 'Custom Audience rate limit',
        80004: 'Ads Management rate limit',
        80005: 'LeadGen rate limit',
        80006: 'Messenger rate limit',
        80008: 'WhatsApp Business rate limit',
        80009: 'Catalog Management rate limit',
        80014: 'Catalog Batch rate limit'
    };

    static RATE_LIMIT_SUBCODES = {
        2446079: 'Ads API v3.3+ rate limit',
        1996: 'Inconsistent API request volume'
    };

    static PERMISSION_CODES = {
        10: 'Permission denied',
        200: 'Permission denied (missing permission)',
        190: 'Access token expired/invalid',
        102: 'Session expired',
        104: 'Incorrect signature'
    };

    /**
     * Phân tích error response từ Facebook API
     * @param {Object} errorResponse - Error response từ API
     * @returns {Object} Error analysis result
     */
    static analyzeError(errorResponse) {
        if (!errorResponse) {
            return this._unknownError();
        }

        const errorCode = errorResponse.code || 0;
        const errorSubcode = errorResponse.error_subcode;
        const message = errorResponse.message || 'Unknown error';

        // Check for rate limit
        if (this._isRateLimitError(errorCode, errorSubcode)) {
            return this._rateLimitError(errorCode, errorSubcode, message);
        }

        // Check for permission errors
        if (errorCode in this.PERMISSION_CODES) {
            return this._permissionError(errorCode, message);
        }

        // Check for server errors (5xx)
        if (errorCode >= 500) {
            return this._serverError(errorCode, message);
        }

        // Invalid request (4xx)
        if (errorCode >= 400 && errorCode < 500) {
            return this._invalidRequestError(errorCode, message);
        }

        return this._unknownError(errorCode, message);
    }

    /**
     * Check if error is rate limit related
     * @param {number} code - Error code
     * @param {number} subcode - Error subcode
     * @returns {boolean}
     */
    static _isRateLimitError(code, subcode) {
        if (code in this.RATE_LIMIT_CODES) {
            return true;
        }
        if (subcode && subcode in this.RATE_LIMIT_SUBCODES) {
            return true;
        }
        return false;
    }

    /**
     * Handle rate limit errors
     * @param {number} code - Error code
     * @param {number} subcode - Error subcode
     * @param {string} message - Error message
     * @returns {Object} Error info
     */
    static _rateLimitError(code, subcode, message) {
        const errorName = this.RATE_LIMIT_CODES[code] || 'Unknown rate limit';

        // Determine backoff time
        let backoff;
        if (code === 4) {
            backoff = 300;
        } else if (code === 17 && subcode === 2446079) {
            backoff = 300;
        } else if (code === 80000 || code === 80004) {
            backoff = 600;
        } else {
            backoff = 180;
        }

        return {
            errorType: FacebookErrorType.RATE_LIMIT,
            isRetryable: true,
            shouldBackoff: true,
            backoffSeconds: backoff,
            errorCode: code,
            errorSubcode: subcode,
            message: message,
            userMessage: `Facebook rate limit (${errorName}). Retry sau ${backoff}s.`,
            rateLimitType: errorName
        };
    }

    /**
     * Handle permission errors
     * @param {number} code - Error code
     * @param {string} message - Error message
     * @returns {Object} Error info
     */
    static _permissionError(code, message) {
        const errorName = this.PERMISSION_CODES[code] || 'Permission error';

        return {
            errorType: FacebookErrorType.PERMISSION,
            isRetryable: false,
            shouldBackoff: false,
            backoffSeconds: 0,
            errorCode: code,
            errorSubcode: null,
            message: message,
            userMessage: `Lỗi quyền truy cập: ${errorName}`
        };
    }

    /**
     * Handle server errors
     * @param {number} code - Error code
     * @param {string} message - Error message
     * @returns {Object} Error info
     */
    static _serverError(code, message) {
        return {
            errorType: FacebookErrorType.SERVER_ERROR,
            isRetryable: true,
            shouldBackoff: true,
            backoffSeconds: 30,
            errorCode: code,
            errorSubcode: null,
            message: message,
            userMessage: `Facebook server error (${code}). Sẽ retry.`
        };
    }

    /**
     * Handle invalid request errors
     * @param {number} code - Error code
     * @param {string} message - Error message
     * @returns {Object} Error info
     */
    static _invalidRequestError(code, message) {
        return {
            errorType: FacebookErrorType.INVALID_REQUEST,
            isRetryable: false,
            shouldBackoff: false,
            backoffSeconds: 0,
            errorCode: code,
            errorSubcode: null,
            message: message,
            userMessage: `Request không hợp lệ (${code}): ${message}`
        };
    }

    /**
     * Handle unknown errors
     * @param {number} code - Error code (optional)
     * @param {string} message - Error message
     * @returns {Object} Error info
     */
    static _unknownError(code = null, message = 'Unknown error') {
        return {
            errorType: FacebookErrorType.UNKNOWN,
            isRetryable: true,
            shouldBackoff: true,
            backoffSeconds: 60,
            errorCode: code,
            errorSubcode: null,
            message: message,
            userMessage: `Lỗi không xác định: ${message}`
        };
    }

    /**
     * Determine if error should fail job immediately
     * @param {Object} errorInfo - Error info từ analyzeError()
     * @returns {boolean}
     */
    static shouldFailImmediately(errorInfo) {
        const errorType = errorInfo.errorType;

        if (errorType === FacebookErrorType.PERMISSION) {
            return true;
        }

        if (errorType === FacebookErrorType.INVALID_REQUEST) {
            const errorCode = errorInfo.errorCode;
            if (errorCode === 400 || errorCode === 403) {
                return true;
            }
        }

        return false;
    }
}

// Export
export { FacebookErrorHandler, FacebookErrorType };