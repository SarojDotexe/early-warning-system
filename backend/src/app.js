require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// Import configurations
const { testConnection } = require('./config/database');
const logger = require('./config/logger');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const authMiddleware = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const householdRoutes = require('./routes/households');
const healthSurveyRoutes = require('./routes/healthSurveys');
const userRoutes = require('./routes/users');
const villageRoutes = require('./routes/villages');
const waterQualityRoutes = require('./routes/waterQuality');
const alertRoutes = require('./routes/alerts');
const reportRoutes = require('./routes/reports');
const syncRoutes = require('./routes/sync');

// Import services
const cronService = require('./services/cronService');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));
app.use(requestLogger);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const dbConnected = await testConnection();
    
    const healthStatus = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV,
      version: require('../package.json').version,
      database: dbConnected ? 'Connected' : 'Disconnected',
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100 + ' MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100 + ' MB'
      }
    };

    if (!dbConnected) {
      healthStatus.status = 'ERROR';
      return res.status(503).json(healthStatus);
    }

    res.status(200).json(healthStatus);
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'ERROR',
      message: 'Service unavailable',
      timestamp: new Date().toISOString()
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/households', authMiddleware, householdRoutes);
app.use('/api/health-surveys', authMiddleware, healthSurveyRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/villages', authMiddleware, villageRoutes);
app.use('/api/water-quality', authMiddleware, waterQualityRoutes);
app.use('/api/alerts', authMiddleware, alertRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);
app.use('/api/sync', authMiddleware, syncRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Health Surveillance System API',
    description: 'Backend service for North East India rural health monitoring',
    version: require('../package.json').version,
    documentation: '/api/docs',
    health: '/health'
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Health Surveillance API Documentation',
    version: '1.0.0',
    endpoints: {
      authentication: {
        'POST /api/auth/login': 'User login',
        'POST /api/auth/register': 'User registration',
        'POST /api/auth/refresh': 'Refresh access token',
        'POST /api/auth/logout': 'User logout'
      },
      households: {
        'GET /api/households': 'List households',
        'POST /api/households': 'Create household',
        'GET /api/households/:id': 'Get household details',
        'PUT /api/households/:id': 'Update household',
        'DELETE /api/households/:id': 'Delete household'
      },
      healthSurveys: {
        'GET /api/health-surveys': 'List health surveys',
        'POST /api/health-surveys': 'Submit health survey',
        'GET /api/health-surveys/:id': 'Get survey details',
        'PUT /api/health-surveys/:id': 'Update survey'
      },
      villages: {
        'GET /api/villages': 'List villages',
        'GET /api/villages/:id': 'Get village details',
        'GET /api/villages/:id/risk-status': 'Get village risk status',
        'PUT /api/villages/:id/risk-status': 'Update risk status'
      },
      waterQuality: {
        'GET /api/water-quality': 'List water quality tests',
        'POST /api/water-quality': 'Submit water quality test',
        'GET /api/water-quality/:id': 'Get test details'
      },
      alerts: {
        'GET /api/alerts': 'List alerts',
        'POST /api/alerts': 'Create alert',
        'PUT /api/alerts/:id': 'Update alert',
        'DELETE /api/alerts/:id': 'Delete alert'
      },
      reports: {
        'GET /api/reports/dashboard': 'Dashboard statistics',
        'GET /api/reports/csv': 'Export CSV report',
        'GET /api/reports/outbreak-summary': 'Outbreak summary'
      },
      sync: {
        'POST /api/sync/offline-data': 'Sync offline data',
        'GET /api/sync/status': 'Sync status'
      }
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The requested endpoint ${req.originalUrl} was not found on this server.`,
    suggestion: 'Check the API documentation at /api/docs'
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || 'localhost';

const startServer = async () => {
  try {
    // Test database connection (optional for demo)
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.log('Running without database connection (demo mode)');
    }

    // Start cron services for periodic tasks
    cronService.startAll();

    // Start HTTP server
    const server = app.listen(PORT, HOST, () => {
      logger.info(`Smart Health Surveillance API server started`);
      logger.info(`Server running on http://${HOST}:${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`Health check: http://${HOST}:${PORT}/health`);
      logger.info(`API documentation: http://${HOST}:${PORT}/api/docs`);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      
      cronService.stopAll();
      
      server.close((err) => {
        if (err) {
          logger.error('Error during server shutdown:', err);
          process.exit(1);
        }
        
        logger.info('Server closed successfully');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
