const express = require('express');
const router = express.Router();
const positionController = require('../controllers/positionController');
const auth = require('../middleware/authMiddleware');

// protect all endpoints
router.use(auth);

// record new GPS position
router.post('/', positionController.record);

// history for a vehicle
router.get('/history/:vehicleId', positionController.history);

// geographic search
router.get('/search/radius', positionController.searchByRadius);
router.get('/search/nearest', positionController.findNearest);

module.exports = router;
