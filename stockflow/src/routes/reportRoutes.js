const express = require('express');
const reports = require('../controllers/reportController');

const router = express.Router();

router.get('/summary', reports.getSummary);

module.exports = router;
