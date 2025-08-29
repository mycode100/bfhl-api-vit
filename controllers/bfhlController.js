const DataProcessor = require('../utils/dataProcessor');

class BfhlController {
    static async handleBfhl(req, res) {
        const startTime = Date.now();
        
        try {
            const validationResult = BfhlController.validateRequest(req);
            if (!validationResult.isValid) {
                return res.status(400).json({
                    is_success: false,
                    error: validationResult.error,
                    timestamp: new Date().toISOString(),
                    request_id: BfhlController.generateRequestId()
                });
            }

            const { data } = req.body;
            const sanitizedData = BfhlController.sanitizeInput(data);
            
            const processed = DataProcessor.processData(sanitizedData);
            const userProfile = BfhlController.getUserProfile();
            
            const response = {
                is_success: true,
                user_id: userProfile.userId,
                email: userProfile.email,
                roll_number: userProfile.rollNumber,
                odd_numbers: processed.oddNumbers,
                even_numbers: processed.evenNumbers,
                alphabets: processed.alphabets,
                special_characters: processed.specialCharacters,
                sum: processed.sum,
                concat_string: processed.concatString,
                metadata: {
                    processing_time_ms: Date.now() - startTime,
                    input_count: sanitizedData.length,
                    timestamp: new Date().toISOString()
                }
            };

            BfhlController.logRequest(req, response, startTime);
            res.status(200).json(response);

        } catch (error) {
            const errorResponse = {
                is_success: false,
                error: "Processing failed",
                error_code: "INTERNAL_ERROR",
                timestamp: new Date().toISOString(),
                request_id: BfhlController.generateRequestId()
            };

            BfhlController.logError(error, req, startTime);
            res.status(500).json(errorResponse);
        }
    }

    static validateRequest(req) {
    if (!req.body) {
        return { isValid: false, error: "Request body is required" };
    }

    const { data } = req.body;

    if (data === undefined || data === null) {
        return { isValid: false, error: "Field 'data' is required" };
    }

    if (!Array.isArray(data)) {
        return { isValid: false, error: "Field 'data' must be an array" };
    }

    if (data.length === 0) {
        return { isValid: false, error: "Field 'data' cannot be empty" };
    }

    if (data.length > 1000) {
        return { isValid: false, error: "Field 'data' cannot exceed 1000 elements" };
    }

    return { isValid: true };
}


    static sanitizeInput(data) {
        return data
            .filter(item => item !== null && item !== undefined)
            .map(item => String(item).trim())
            .filter(item => item.length > 0)
            .slice(0, 1000);
    }

    static getUserProfile() {
        return {
            userId: "john_doe_17091999",
            email: "john@xyz.com",
            rollNumber: "ABCD123"
        };
    }

    static generateRequestId() {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    static logRequest(req, response, startTime) {
        const logData = {
            method: req.method,
            url: req.url,
            ip: req.ip || req.connection.remoteAddress,
            userAgent: req.get('User-Agent'),
            inputSize: req.body?.data?.length || 0,
            processingTime: Date.now() - startTime,
            success: response.is_success,
            timestamp: new Date().toISOString()
        };
        
        console.log(`[SUCCESS] ${JSON.stringify(logData)}`);
    }

    static logError(error, req, startTime) {
        const errorLog = {
            error: error.message,
            stack: error.stack,
            method: req.method,
            url: req.url,
            ip: req.ip || req.connection.remoteAddress,
            processingTime: Date.now() - startTime,
            timestamp: new Date().toISOString()
        };
        
        console.error(`[ERROR] ${JSON.stringify(errorLog)}`);
    }
}

module.exports = { 
    handleBfhl: BfhlController.handleBfhl,
    BfhlController 
};
