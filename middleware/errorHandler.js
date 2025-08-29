class ErrorHandler {
    static globalErrorHandler(err, req, res, next) {
        const errorDetails = ErrorHandler.analyzeError(err);
        const errorResponse = ErrorHandler.createErrorResponse(err, req, errorDetails);
        
        ErrorHandler.logError(err, req, errorDetails);
        
        res.status(errorDetails.statusCode).json(errorResponse);
    }

    static analyzeError(err) {
        const errorMap = {
            'ValidationError': { statusCode: 400, code: 'VALIDATION_ERROR' },
            'SyntaxError': { statusCode: 400, code: 'INVALID_JSON' },
            'TypeError': { statusCode: 400, code: 'TYPE_ERROR' },
            'RangeError': { statusCode: 400, code: 'RANGE_ERROR' },
            'MongoError': { statusCode: 503, code: 'DATABASE_ERROR' },
            'TimeoutError': { statusCode: 408, code: 'REQUEST_TIMEOUT' },
            'PayloadTooLargeError': { statusCode: 413, code: 'PAYLOAD_TOO_LARGE' }
        };

        const errorType = err.constructor.name;
        const errorInfo = errorMap[errorType] || { statusCode: 500, code: 'INTERNAL_ERROR' };

        if (err.statusCode) {
            errorInfo.statusCode = err.statusCode;
        }

        return {
            ...errorInfo,
            type: errorType,
            isOperational: err.isOperational || false
        };
    }

    static createErrorResponse(err, req, errorDetails) {
        const baseResponse = {
            is_success: false,
            error_code: errorDetails.code,
            timestamp: new Date().toISOString(),
            request_id: req.requestId || ErrorHandler.generateRequestId(),
            path: req.path
        };

        if (process.env.NODE_ENV === 'development') {
            return {
                ...baseResponse,
                error: err.message,
                stack: err.stack,
                details: {
                    type: errorDetails.type,
                    operational: errorDetails.isOperational
                }
            };
        }

        const productionMessages = {
            'VALIDATION_ERROR': 'Invalid input data provided',
            'INVALID_JSON': 'Invalid JSON format in request body',
            'TYPE_ERROR': 'Data type mismatch in request',
            'RANGE_ERROR': 'Value out of acceptable range',
            'DATABASE_ERROR': 'Database service temporarily unavailable',
            'REQUEST_TIMEOUT': 'Request processing timeout',
            'PAYLOAD_TOO_LARGE': 'Request payload exceeds size limit',
            'INTERNAL_ERROR': 'Internal server error occurred'
        };

        return {
            ...baseResponse,
            error: productionMessages[errorDetails.code] || 'An error occurred while processing your request'
        };
    }

    static logError(err, req, errorDetails) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            error: {
                message: err.message,
                type: errorDetails.type,
                code: errorDetails.code,
                stack: err.stack,
                operational: errorDetails.isOperational
            },
            request: {
                id: req.requestId,
                method: req.method,
                url: req.originalUrl,
                path: req.path,
                ip: req.ip || req.connection?.remoteAddress,
                userAgent: req.get('User-Agent'),
                body: ErrorHandler.sanitizeRequestBody(req.body),
                query: req.query,
                params: req.params
            },
            response: {
                statusCode: errorDetails.statusCode
            },
            server: {
                nodeVersion: process.version,
                platform: process.platform,
                memory: process.memoryUsage(),
                uptime: process.uptime()
            }
        };

        if (errorDetails.statusCode >= 500) {
            console.error(`[CRITICAL ERROR] ${JSON.stringify(logEntry, null, 2)}`);
        } else if (errorDetails.statusCode >= 400) {
            console.warn(`[CLIENT ERROR] ${JSON.stringify(logEntry, null, 2)}`);
        } else {
            console.log(`[ERROR] ${JSON.stringify(logEntry, null, 2)}`);
        }
    }

    static sanitizeRequestBody(body) {
        if (!body) return null;
        
        const sanitized = { ...body };
        const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
        
        Object.keys(sanitized).forEach(key => {
            if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
                sanitized[key] = '[REDACTED]';
            }
        });
        
        return sanitized;
    }

    static generateRequestId() {
        return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    static notFoundHandler(req, res) {
        res.status(404).json({
            is_success: false,
            error: `Route ${req.method} ${req.path} not found`,
            error_code: 'NOT_FOUND',
            timestamp: new Date().toISOString(),
            available_endpoints: [
                'POST /bfhl - Process data array',
                'GET /bfhl - Get operation code',
                'GET /health - Health check'
            ]
        });
    }

    static asyncWrapper(fn) {
        return (req, res, next) => {
            Promise.resolve(fn(req, res, next)).catch(next);
        };
    }
}

module.exports = {
    errorHandler: ErrorHandler.globalErrorHandler,
    notFoundHandler: ErrorHandler.notFoundHandler,
    asyncWrapper: ErrorHandler.asyncWrapper,
    ErrorHandler
};
