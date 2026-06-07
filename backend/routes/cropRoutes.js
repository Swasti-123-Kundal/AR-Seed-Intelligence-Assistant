const express = require('express');
const router = express.Router();
const { getCropInfo } = require('../controllers/cropController');

router.post('/', getCropInfo);

module.exports = router;
