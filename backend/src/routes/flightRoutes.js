const express = require('express');
const router = express.Router();
const { getAllFlights, getFlightById, createFlight } = require('../controllers/flightController');

router.get('/', getAllFlights);
router.get('/:id', getFlightById);
router.post('/', createFlight); // Later add admin middleware

module.exports = router;
