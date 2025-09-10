const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { catchAsync } = errorHandler;
const router = express.Router();

router.get('/', catchAsync(async (req, res) => {
  res.json({ message: 'Users endpoint - coming soon' });
}));

module.exports = router;

