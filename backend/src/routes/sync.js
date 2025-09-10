const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { catchAsync } = errorHandler;
const router = express.Router();

router.post('/offline-data', catchAsync(async (req, res) => {
  res.json({ message: 'Sync offline data - coming soon' });
}));

module.exports = router;

