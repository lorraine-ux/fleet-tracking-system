const db = require('../db');
const positionService = require('./positionService');

function checkDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not configured');
  }
}

exports.list = async (userId) => {
  checkDb();
  const res = await db.query('SELECT * FROM vehicles WHERE user_id = $1', [userId]);
  return res.rows;
};

exports.getById = async (id) => {
  const res = await db.query('SELECT * FROM vehicles WHERE id = $1', [id]);
  return res.rows[0];
};

exports.create = async ({ name, plate, userId }) => {
  if (!name || !plate) {
    throw new Error('INVALID_DATA');
  }
  const res = await db.query(
    'INSERT INTO vehicles(name, plate, user_id) VALUES($1, $2, $3) RETURNING *',
    [name, plate, userId]
  );
  const vehicle = res.rows[0];

  // Liste de villes réalistes en Côte d'Ivoire pour l'initialisation
  const cities = [
    { name: 'Abidjan', lat: 5.36, lon: -4.01 },
    { name: 'San Pedro', lat: 4.75, lon: -6.64 },
    { name: 'Bouaké', lat: 7.69, lon: -5.03 },
    { name: 'Yamoussoukro', lat: 6.81, lon: -5.28 },
    { name: 'Gagnoa', lat: 6.13, lon: -5.94 }
  ];

  const city = cities[Math.floor(Math.random() * cities.length)];
  const lat = city.lat + (Math.random() - 0.5) * 0.01; // Petit décalage pour ne pas avoir 10 camions au même pixel
  const lon = city.lon + (Math.random() - 0.5) * 0.01;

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
