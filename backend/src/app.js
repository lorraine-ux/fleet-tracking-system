require('dotenv').config();
const express = require('express');
const cors = require('cors');

if (!process.env.DATABASE_URL) {
  console.warn('WARNING: DATABASE_URL is not set in environment; database queries will fail.');
}

const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const positionRoutes = require('./routes/positions');

const app = express();
app.use(cors());
app.use(express.json());

// mount routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/positions', positionRoutes);

// basic health check
app.get('/', (req, res) => res.send('Fleet tracker API running'));

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
