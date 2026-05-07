const express = require('express');
const router = express.Router();
const { getWatchlist, addToWatchlist, removeFromWatchlist, addAlert } = require('../controllers/watchlistController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',                     protect, getWatchlist);
router.post('/add',                 protect, addToWatchlist);
router.delete('/:coinId',           protect, removeFromWatchlist);
router.post('/:coinId/alert',       protect, addAlert);

module.exports = router;
