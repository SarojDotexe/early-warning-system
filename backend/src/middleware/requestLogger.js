const logger = require('../config/logger');

const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log request details
  const requestData = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    contentLength: req.get('Content-Length') || 0,
    timestamp: new Date().toISOString()
  };

  // Add user information if available
  if (req.user) {
    requestData.userId = req.user.id;
    requestData.userRole = req.user.role;
  }

  // Override res.end to capture response time and status
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const responseTime = Date.now() - startTime;
    
    // Log API request with response details
    logger.logAPIRequest(
      req.method,
      req.originalUrl,
      req.user?.id,
      responseTime
    );

    // Log detailed request/response info
    logger.info('REQUEST_COMPLETED', {
      ...requestData,
      statusCode: res.statusCode,
      responseTime: responseTime,
      contentLength: res.get('Content-Length') || 0
    });

    // Call original end method
    originalEnd.call(res, chunk, encoding);
  };

  next();
};

module.exports = requestLogger;
