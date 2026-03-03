-- Initialize database schema for fleet tracker

-- enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- users table for simple authentication
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);

-- vehicles
CREATE TABLE IF NOT EXISTS vehicles (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    plate TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- position records
CREATE TABLE IF NOT EXISTS positions (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE CASCADE,
    location GEOMETRY(POINT,4326) NOT NULL,
    recorded_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- indexes
CREATE INDEX IF NOT EXISTS idx_positions_vehicle ON positions(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_positions_location ON positions USING GIST(location);
