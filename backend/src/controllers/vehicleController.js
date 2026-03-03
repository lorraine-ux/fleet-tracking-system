const vehicleService = require('../services/vehicleService');

exports.list = async (req, res) => {
  try {
    const rows = await vehicleService.list(req.user.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching vehicles' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, plate } = req.body;
    if (!name || !plate) {
      return res.status(400).json({ message: 'Name and plate are required' });
    }
    const vehicle = await vehicleService.create({ name, plate, userId: req.user.id });
    res.status(201).json(vehicle);
  } catch (e) {
    if (e.code === '23505') {
      // violation de contrainte UNIQUE (ex: plaque déjà utilisée)
      return res.status(409).json({ message: 'Vehicle with this plate already exists' });
    }
    if (e.message === 'INVALID_DATA') {
      return res.status(400).json({ message: 'Invalid vehicle data' });
    }
    res.status(500).json({ message: 'Error creating vehicle' });
  }
};

exports.get = async (req, res) => {
  try {
    const v = await vehicleService.getById(req.params.id);
    if (!v) return res.status(404).json({ message: 'Not found' });
    res.json(v);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching vehicle' });
  }
};

exports.update = async (req, res) => {
  try {
    const v = await vehicleService.update(req.params.id, req.body);
    if (!v) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    res.json(v);
  } catch (e) {
    if (e.message === 'INVALID_DATA') {
      return res.status(400).json({ message: 'Invalid vehicle data' });
    }
    res.status(500).json({ message: 'Error updating vehicle' });
  }
};

exports.remove = async (req, res) => {
  try {
    await vehicleService.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ message: 'Error deleting vehicle' });
  }
};
