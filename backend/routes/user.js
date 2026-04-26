const express = require('express');
const authenticateToken = require('../middleware/auth');
const { getDashboard } = require('../controllers/userController');

const router = express.Router();

router.get('/dashboard', authenticateToken, getDashboard);

module.exports = router;
