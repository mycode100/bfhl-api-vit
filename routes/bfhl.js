const express = require('express');
const rateLimit = require('express-rate-limit');
const { handleBfhl } = require('../controllers/bfhlController');

const router = express.Router();

const bfhlRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        is_success: false,
        error: "Too many requests, please try again later",
        error_code: "RATE_LIMIT_EXCEEDED",
        retry_after: "15 minutes"
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
        return req.ip === '127.0.0.1' || req.ip === '::1';
    }
});

const requestLogger = (req, res, next) => {
    req.requestStartTime = Date.now();
    req.requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - IP: ${req.ip} - ID: ${req.requestId}`);
    next();
};

const validateContentType = (req, res, next) => {
    if (req.method === 'POST' && !req.is('application/json')) {
        return res.status(415).json({
            is_success: false,
            error: "Content-Type must be application/json",
            error_code: "INVALID_CONTENT_TYPE"
        });
    }
    next();
};

const securityHeaders = (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
};

router.use(requestLogger);
router.use(securityHeaders);
router.use(validateContentType);

router.post('/bfhl', bfhlRateLimit, handleBfhl);

router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        service: 'BFHL API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

router.get('/bfhl', (req, res) => {
    res.status(200).json({
        operation_code: 1,
        message: "GET method successful",
        service: "BFHL API",
        endpoints: {
            post: "/bfhl - Process data array",
            get: "/bfhl - Get operation code",
            health: "/health - Service health check"
        }
    });
});

router.all('*', (req, res) => {
    res.status(404).json({
        is_success: false,
        error: "Endpoint not found",
        error_code: "NOT_FOUND",
        available_endpoints: ["/bfhl", "/health"]
    });
});

module.exports = router;
