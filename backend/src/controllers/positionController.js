const positionService = require('../services/positionService');

// record a GPS point
exports.record = async (req, res) => {
  try {
    const { vehicleId, latitude, longitude, timestamp } = req.body;
    if (!vehicleId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: 'vehicleId, latitude and longitude are required' });
    }
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }
    const pos = await positionService.record({ vehicleId, latitude: lat, longitude: lon, timestamp });
    res.status(201).json(pos);
  } catch (e) {
    console.error(e);
    if (e.message === 'INVALID_DATA') {
      return res.status(400).json({ message: 'Invalid position data' });
    }
    res.status(500).json({ message: 'Error recording position' });
  }
};

exports.history = async (req, res) => {
  try {
    const hist = await positionService.getHistory(req.params.vehicleId);
    res.json(hist);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching history' });
  }
};

exports.searchByRadius = async (req, res) => {
  try {
    const { lat, lon, radius } = req.query;
    if (!lat || !lon || !radius) return res.status(400).json({ message: 'Missing parameters' });
    const results = await positionService.findInRadius(parseFloat(lat), parseFloat(lon), parseFloat(radius));
    res.json(results);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Error searching by radius' });
  }
};

exports.findNearest = async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) return res.status(400).json({ message: 'Missing parameters' });
    const result = await positionService.findNearest(parseFloat(lat), parseFloat(lon));
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Error finding nearest vehicle' });
  }
};
