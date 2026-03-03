const db = require('../db');

exports.record = async ({ vehicleId, latitude, longitude, timestamp }) => {
  if (!vehicleId || typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('INVALID_DATA');
  }
  // use PostGIS point
  const res = await db.query(
    `INSERT INTO positions(vehicle_id, location, recorded_at)
     VALUES($1, ST_SetSRID(ST_MakePoint($2, $3), 4326), $4)
     RETURNING *`,
    [vehicleId, longitude, latitude, timestamp || new Date()]
  );
  return res.rows[0];
};

exports.getHistory = async (vehicleId) => {
  const res = await db.query(
    `SELECT id,
            ST_X(location) AS longitude,
            ST_Y(location) AS latitude,
            recorded_at
     FROM positions
     WHERE vehicle_id = $1
     ORDER BY recorded_at`,
    [vehicleId]
  );
  return res.rows;
};

// Find latest positions of all vehicles within a radius (meters)
exports.findInRadius = async (lat, lon, radius) => {
  const res = await db.query(
    `SELECT DISTINCT ON (vehicle_id)
            v.name, v.plate, p.vehicle_id,
            ST_X(p.location) AS longitude,
            ST_Y(p.location) AS latitude,
            p.recorded_at,
            ST_Distance(p.location, ST_SetSRID(ST_MakePoint($1, $2), 4326), true) AS distance
     FROM positions p
     JOIN vehicles v ON v.id = p.vehicle_id
     WHERE ST_DWithin(p.location, ST_SetSRID(ST_MakePoint($1, $2), 4326), $3, true)
     ORDER BY vehicle_id, recorded_at DESC`,
    [lon, lat, radius]
  );
  return res.rows;
};

// Find the nearest vehicle (latest position)
exports.findNearest = async (lat, lon) => {
  const res = await db.query(
    `SELECT v.name, v.plate, p.vehicle_id,
            ST_X(p.location) AS longitude,
            ST_Y(p.location) AS latitude,
            p.recorded_at,
            ST_Distance(p.location, ST_SetSRID(ST_MakePoint($1, $2), 4326), true) AS distance
     FROM positions p
     JOIN vehicles v ON v.id = p.vehicle_id
     ORDER BY p.location <-> ST_SetSRID(ST_MakePoint($1, $2), 4326)
     LIMIT 1`,
    [lon, lat]
  );
  return res.rows[0];
};
