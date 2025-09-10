const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { catchAsync } = errorHandler;
const router = express.Router();

// Placeholder household routes - to be implemented
router.get('/', catchAsync(async (req, res) => {
  res.json({ message: 'Households endpoint - coming soon' });
}));

module.exports = router;

