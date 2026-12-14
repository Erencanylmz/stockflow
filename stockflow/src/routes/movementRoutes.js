const express = require('express');
const movements = require('../controllers/movementController');

const router = express.Router();

router.get('/', movements.getAllMovements);

module.exports = router;
