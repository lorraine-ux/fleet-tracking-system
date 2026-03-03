const db = require('../db');
const positionService = require('./positionService');

function checkDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not configured');
  }
}

exports.list = async () => {
  checkDb();
  const res = await db.query('SELECT * FROM vehicles');
  return res.rows;
};

exports.getById = async (id) => {
  const res = await db.query('SELECT * FROM vehicles WHERE id = $1', [id]);
  return res.rows[0];
};

exports.create = async ({ name, plate }) => {
  if (!name || !plate) {
    throw new Error('INVALID_DATA');
  }
  const res = await db.query(
    'INSERT INTO vehicles(name, plate) VALUES($1, $2) RETURNING *',
    [name, plate]
  );
  const vehicle = res.rows[0];

  // Automatiquement ajouter une position initiale réaliste en Côte d'Ivoire
  // On utilise une zone plus au nord (Lat > 5.6) pour être sûr d'être sur la terre ferme
  const lat = 5.6 + Math.random() * 2.0; // Entre 5.6 et 7.6 (Zone Abidjan-Bouaké)
  const lon = -5.5 + Math.random() * 2.0; // Entre -5.5 et -3.5 (Centre-Est)

  await positionService.record({
    vehicleId: vehicle.id,
    latitude: lat,
    longitude: lon,
    timestamp: new Date()
  });

  return vehicle;
};

exports.update = async (id, data) => {
  if (!data || Object.keys(data).length === 0) {
    throw new Error('INVALID_DATA');
  }
  const fields = [];
  const values = [];
  let idx = 1;
  for (const key in data) {
    fields.push(`${key} = $${idx}`);
    values.push(data[key]);
    idx++;
  }
  values.push(id);
  const query = `UPDATE vehicles SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`;
  const res = await db.query(query, values);
  return res.rows[0];
};

exports.remove = async (id) => {
  await db.query('DELETE FROM vehicles WHERE id = $1', [id]);
};
