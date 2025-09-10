const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const errorHandler = require('../middleware/errorHandler');
const { AppError, catchAsync } = errorHandler;
const logger = require('../config/logger');
const QRCode = require('qrcode');

const router = express.Router();

// Mock user data (in real implementation, this would be from database)
const mockUsers = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    username: 'admin',
    email: 'admin@health-surveillance.ne',
    password_hash: '$2b$12$rKJ3TYPUkrCHm1oQ8sJ9ue4mPEjVfaJJEXrm9Ps4Lk1M6Gf3YzUKm', // password: admin123
    role: 'health_officer',
    full_name: 'Admin User',
    district_id: 'district-1',
    is_active: true
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    username: 'asha001',
    email: 'asha001@health-surveillance.ne',
    password_hash: '$2b$12$rKJ3TYPUkrCHm1oQ8sJ9ue4mPEjVfaJJEXrm9Ps4Lk1M6Gf3YzUKm', // password: asha123
    role: 'asha_worker',
    full_name: 'ASHA Worker 001',
    village_id: 'village-1',
    is_active: true
  }
];

// Validation rules
const loginValidation = [
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3 })
    .withMessage('Username must be at least 3 characters long'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
];

const registrationValidation = [
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3-50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers and underscores'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('role')
    .isIn(['public', 'asha_worker', 'health_officer'])
    .withMessage('Role must be one of: public, asha_worker, health_officer'),
  body('full_name')
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ max: 150 })
    .withMessage('Full name must not exceed 150 characters')
];

const householdLoginValidation = [
  body('household_code')
    .notEmpty()
    .withMessage('Household code is required')
    .isLength({ min: 5, max: 20 })
    .withMessage('Invalid household code format')
];

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      villageId: user.village_id,
      districtId: user.district_id
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/login - User login
router.post('/login', loginValidation, catchAsync(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('Validation failed', 400, true, { errors: errors.array() }));
  }

  const { username, password } = req.body;

  // Find user (in real app, query database)
  const user = mockUsers.find(u => u.username === username);
  if (!user) {
    logger.logSecurityEvent('LOGIN_FAILED', {
      username,
      reason: 'User not found',
      ip: req.ip
    });
    return next(new AppError('Invalid credentials', 401));
  }

  // Check if user is active
  if (!user.is_active) {
    logger.logSecurityEvent('LOGIN_FAILED', {
      username,
      reason: 'Account disabled',
      ip: req.ip
    });
    return next(new AppError('Account is disabled', 401));
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    logger.logSecurityEvent('LOGIN_FAILED', {
      username,
      reason: 'Invalid password',
      ip: req.ip
    });
    return next(new AppError('Invalid credentials', 401));
  }

  // Generate tokens
  const token = generateToken(user);
  const refreshToken = generateRefreshToken(user);

  // Log successful login
  logger.logSecurityEvent('LOGIN_SUCCESS', {
    userId: user.id,
    username: user.username,
    role: user.role,
    ip: req.ip
  });

  // Remove password from response
  const userResponse = {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    full_name: user.full_name,
    village_id: user.village_id,
    district_id: user.district_id
  };

  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: {
      user: userResponse,
      token,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    }
  });
}));

// POST /api/auth/household-login - Household QR/Barcode login
router.post('/household-login', householdLoginValidation, catchAsync(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('Validation failed', 400, true, { errors: errors.array() }));
  }

  const { household_code } = req.body;

  // Mock household data (in real app, query database)
  const mockHousehold = {
    id: 'household-1',
    household_code: 'HH001',
    village_id: 'village-1',
    family_size: 5,
    head_of_family: 'Ram Bahadur',
    water_source: 'tube_well'
  };

  if (household_code !== mockHousehold.household_code) {
    logger.logSecurityEvent('HOUSEHOLD_LOGIN_FAILED', {
      household_code,
      reason: 'Invalid household code',
      ip: req.ip
    });
    return next(new AppError('Invalid household code', 401));
  }

  // Create temporary user for household
  const householdUser = {
    id: `household_${mockHousehold.id}`,
    username: household_code,
    role: 'public',
    household_id: mockHousehold.id,
    village_id: mockHousehold.village_id
  };

  // Generate token for household
  const token = generateToken(householdUser);

  logger.logSecurityEvent('HOUSEHOLD_LOGIN_SUCCESS', {
    household_code,
    household_id: mockHousehold.id,
    village_id: mockHousehold.village_id,
    ip: req.ip
  });

  res.status(200).json({
    status: 'success',
    message: 'Household login successful',
    data: {
      household: mockHousehold,
      user: householdUser,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    }
  });
}));

// POST /api/auth/register - User registration
router.post('/register', registrationValidation, catchAsync(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('Validation failed', 400, true, { errors: errors.array() }));
  }

  const { username, email, password, role, full_name, village_id, district_id } = req.body;

  // Check if user already exists
  const existingUser = mockUsers.find(u => u.username === username || u.email === email);
  if (existingUser) {
    return next(new AppError('User already exists with this username or email', 409));
  }

  // Hash password
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  const password_hash = await bcrypt.hash(password, saltRounds);

  // Create new user (in real app, save to database)
  const newUser = {
    id: `user_${Date.now()}`,
    username,
    email,
    password_hash,
    role,
    full_name,
    village_id,
    district_id,
    is_active: true,
    created_at: new Date().toISOString()
  };

  // Add to mock data
  mockUsers.push(newUser);

  logger.logSecurityEvent('USER_REGISTERED', {
    userId: newUser.id,
    username,
    role,
    ip: req.ip
  });

  // Generate token
  const token = generateToken(newUser);

  const userResponse = {
    id: newUser.id,
    username: newUser.username,
    email: newUser.email,
    role: newUser.role,
    full_name: newUser.full_name,
    village_id: newUser.village_id,
    district_id: newUser.district_id
  };

  res.status(201).json({
    status: 'success',
    message: 'User registered successfully',
    data: {
      user: userResponse,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    }
  });
}));

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required', 400));
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Find user
    const user = mockUsers.find(u => u.id === decoded.id);
    if (!user || !user.is_active) {
      return next(new AppError('Invalid refresh token', 401));
    }

    // Generate new access token
    const newToken = generateToken(user);

    res.status(200).json({
      status: 'success',
      message: 'Token refreshed successfully',
      data: {
        token: newToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
      }
    });

  } catch (error) {
    logger.logSecurityEvent('TOKEN_REFRESH_FAILED', {
      error: error.message,
      ip: req.ip
    });
    return next(new AppError('Invalid refresh token', 401));
  }
}));

// POST /api/auth/logout - User logout
router.post('/logout', catchAsync(async (req, res, next) => {
  // In a real implementation, you would blacklist the token
  // or remove it from a token store like Redis
  
  logger.logSecurityEvent('USER_LOGOUT', {
    ip: req.ip
  });

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
}));

// GET /api/auth/generate-household-qr/:householdCode - Generate QR code for household
router.get('/generate-household-qr/:householdCode', catchAsync(async (req, res, next) => {
  const { householdCode } = req.params;

  if (!householdCode || householdCode.length < 3) {
    return next(new AppError('Invalid household code', 400));
  }

  try {
    // Generate QR code containing household login URL
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login/household/${householdCode}`;
    const qrCodeDataUrl = await QRCode.toDataURL(loginUrl, {
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'QR code generated successfully',
      data: {
        household_code: householdCode,
        qr_code: qrCodeDataUrl,
        login_url: loginUrl
      }
    });

  } catch (error) {
    logger.error('QR code generation failed:', error);
    return next(new AppError('Failed to generate QR code', 500));
  }
}));

// GET /api/auth/me - Get current user info
router.get('/me', catchAsync(async (req, res, next) => {
  // This endpoint would typically be protected, but for demo purposes
  // we'll allow it to show the expected response format
  
  res.status(200).json({
    status: 'success',
    message: 'User information retrieved successfully',
    data: {
      user: {
        id: 'demo-user-id',
        username: 'demo-user',
        role: 'public',
        full_name: 'Demo User',
        village_id: null,
        district_id: null
      }
    }
  });
}));

module.exports = router;
