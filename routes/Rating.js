const express = require('express');
const router = express.Router();
const { createRating, createOrUpdateRating } = require('../controllers/rating');
const auth = require('../middleware/auth');
router.post('/create', auth, createRating);
router.post('/update', auth, createOrUpdateRating);

module.exports = router;