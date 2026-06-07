const express = require('express');
const router = express.Router();
const { analyzeBrand } = require('../controllers/brandController');

router.post('/', analyzeBrand);

module.exports = router;
