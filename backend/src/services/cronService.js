const cron = require('node-cron');
const logger = require('../config/logger');

class CronService {
  constructor() {
    this.jobs = [];
  }

  startAll() {
    logger.info('Starting cron services...');
    // Add cron jobs here in the future
  }

  stopAll() {
    logger.info('Stopping cron services...');
    this.jobs.forEach(job => job.stop());
  }
}

module.exports = new CronService();
