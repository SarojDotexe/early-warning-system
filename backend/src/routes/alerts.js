const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { catchAsync } = errorHandler;
const router = express.Router();

router.get('/', catchAsync(async (req, res) => {
  res.json({ message: 'Alerts endpoint - coming soon' });
}));

module.exports = router;

