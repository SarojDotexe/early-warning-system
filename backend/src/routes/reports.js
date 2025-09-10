const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { catchAsync } = errorHandler;
const router = express.Router();

router.get('/dashboard', catchAsync(async (req, res) => {
  res.json({ message: 'Reports dashboard - coming soon' });
}));

module.exports = router;

