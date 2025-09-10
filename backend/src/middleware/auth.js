const jwt = require('jsonwebtoken');
const errorHandler = require('./errorHandler');
const { AppError, catchAsync } = errorHandler;
const logger = require('../config/logger');

// Verify JWT token
const verifyToken = (token) => {
  return new Promise((resolve, reject) => {
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        reject(err);
      } else {
        resolve(decoded);
      }
    });
  });
};

// Main authentication middleware
const authenticate = catchAsync(async (req, res, next) => {
  // 1) Getting token and check if it's there
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    logger.logSecurityEvent('AUTHENTICATION_FAILED', {
      reason: 'No token provided',
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.originalUrl
    });
    
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  // 2) Verify token
  let decoded;
  try {
    decoded = await verifyToken(token);
  } catch (error) {
    logger.logSecurityEvent('AUTHENTICATION_FAILED', {
      reason: 'Invalid token',
      token: token.substring(0, 20) + '...',
      error: error.message,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.originalUrl
    });

    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token. Please log in again!', 401));
    } else if (error.name === 'TokenExpiredError') {
      return next(new AppError('Your token has expired! Please log in again.', 401));
    }
    
    return next(new AppError('Authentication failed!', 401));
  }

  // 3) Check if user still exists (in a real app, you'd check the database)
  // For now, we'll add basic validation
  if (!decoded.id || !decoded.role) {
    logger.logSecurityEvent('AUTHENTICATION_FAILED', {
      reason: 'Invalid token payload',
      decoded: decoded,
      ip: req.ip
    });
    
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  // 4) Check if user changed password after the token was issued
  // (You would implement this check against your database)
  
  // Grant access to protected route
  req.user = {
    id: decoded.id,
    username: decoded.username,
    role: decoded.role,
    villageId: decoded.villageId,
    districtId: decoded.districtId
  };
  
  next();
});

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('You must be authenticated to access this resource.', 401));
    }

    if (!roles.includes(req.user.role)) {
      logger.logSecurityEvent('AUTHORIZATION_FAILED', {
        userId: req.user.id,
        userRole: req.user.role,
        requiredRoles: roles,
        resource: req.originalUrl,
        method: req.method,
        ip: req.ip
      });
      
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    
    next();
  };
};

// Check if user can access specific village data
const authorizeVillageAccess = catchAsync(async (req, res, next) => {
  const { villageId } = req.params;
  const user = req.user;

  // Health officers can access all villages in their district
  if (user.role === 'health_officer') {
    // TODO: Check if village belongs to user's district
    return next();
  }

  // ASHA workers can only access their assigned village
  if (user.role === 'asha_worker') {
    if (user.villageId !== villageId) {
      logger.logSecurityEvent('VILLAGE_ACCESS_DENIED', {
        userId: user.id,
        userVillageId: user.villageId,
        requestedVillageId: villageId,
        ip: req.ip
      });
      
      return next(new AppError('You can only access data for your assigned village.', 403));
    }
  }

  // Public users can only access their own household's village
  if (user.role === 'public') {
    // TODO: Check if user's household belongs to this village
    return next();
  }

  next();
});

// Check if user can access specific household data
const authorizeHouseholdAccess = catchAsync(async (req, res, next) => {
  const { householdId } = req.params;
  const user = req.user;

  // Health officers and ASHA workers can access households in their area
  if (user.role === 'health_officer' || user.role === 'asha_worker') {
    // TODO: Implement proper household access check
    return next();
  }

  // Public users can only access their own household
  if (user.role === 'public') {
    // TODO: Check if household belongs to this user
    return next();
  }

  next();
});

// Rate limiting for sensitive operations
const sensitiveOperationLimit = catchAsync(async (req, res, next) => {
  // TODO: Implement Redis-based rate limiting for sensitive operations
  // For now, just log the attempt
  logger.logSecurityEvent('SENSITIVE_OPERATION', {
    userId: req.user?.id,
    operation: req.originalUrl,
    method: req.method,
    ip: req.ip
  });
  
  next();
});

module.exports = {
  authenticate,
  authorize,
  authorizeVillageAccess,
  authorizeHouseholdAccess,
  sensitiveOperationLimit
};
