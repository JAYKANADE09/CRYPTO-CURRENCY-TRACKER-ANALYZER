const express = require('express');
const router = express.Router();
const { register, login, getMe, updateCurrency } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login',    login);
router.get('/me',        protect, getMe);
router.put('/currency',  protect, updateCurrency);

module.exports = router;
