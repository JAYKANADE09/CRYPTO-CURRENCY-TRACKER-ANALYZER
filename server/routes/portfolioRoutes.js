const express = require('express');
const router = express.Router();
const { getPortfolio, addHolding, removeHolding } = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',               protect, getPortfolio);
router.post('/add',           protect, addHolding);
router.delete('/:holdingId',  protect, removeHolding);

module.exports = router;
