# Fleet Tracking System (SIG EIT3)

Application for real-time tracking of vehicles using geolocation and PostGIS.

## Stack
- Frontend: React + React Leaflet
- Backend: Node.js + Express
- Database: PostgreSQL with PostGIS extension

## Setup

### 1. Database Setup
- Install PostgreSQL and PostGIS
- Create a database:
```sql
CREATE DATABASE fleetdb;
```
- Connect to fleetdb and run `db/init.sql`:
```powershell
psql -U postgres -d fleetdb -f "path/to/db/init.sql"
```
- Insert a test user with bcrypt hashed password:
```sql
INSERT INTO users(username, password_hash)
VALUES('admin', '$2b$10$...');  -- use bcrypt hash
```

### 2. Backend Setup
```powershell
cd backend
npm install           # also installs jsonwebtoken for JWT support
cp .env.example .env  # you can also create .env manually
# Edit backend/.env with your DATABASE_URL (e.g. postgres://user:pass@host:port/db)
# and set JWT_SECRET.
# Le backend utilise par défaut le port 3001 si PORT n'est pas défini.
# Exemple de .env :
#   DATABASE_URL=postgres://fleetuser:motdepasse@localhost:5432/fleetdb
#   JWT_SECRET=unSecretTresFort
#   PORT=3001
npm run dev
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
npm start
```

The frontend will run on http://localhost:3000 and proxy API calls to http://localhost:3001 (voir `proxy` dans `frontend/package.json`).

## Features Implemented
- ✅ Simple login (validation basic)
- ✅ CRUD vehicles endpoints
- ✅ Record GPS positions with PostGIS point
- ✅ Map view displaying last position and track polyline
- ✅ History endpoint for a vehicle
- ✅ PostGIS index (GIST) for spatial queries
- ✅ Geographic search (radius + nearest vehicle)

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Database logic
│   │   ├── app.js         # Express app
│   │   └── db.js          # DB connection
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── db/
│   └── init.sql           # Schema + PostGIS
└── README.md
```

## Next Steps / Enhancements

1. **Authentication**
   - ✅ JWT-based login implemented (token expires in 1h)
   - ✅ Registration endpoint added; frontend provides sign-up form
   - Frontend stores token and sends `Authorization: Bearer` header
   - Backend routes for vehicles/positions protected by middleware
   - Passwords hashed with bcrypt on registration

2. **UI Improvements**
   - ✅ Login and registration flows with validation
   - ✅ Styled forms for login/registration (centered card layout)
   - ✅ Vehicle list sidebar on map with create/edit/delete
   - ✅ Bouton de sélection de véhicule + panneau de recherche géographique
   - ✅ Bouton de déconnexion sur la page carte
   - ✅ Rafraîchissement automatique des données et bouton de simulation de positions
   - (Next: vehicle details modal, real-time updates avec WebSocket)

3. **Geographic Search**
   - Endpoint for vehicles within radius: `ST_DWithin(positions.location, point, radius, true)`
   - Endpoint for nearest vehicle: `ORDER BY positions.location <-> point LIMIT 1`
   - Utilisation d'un index GIST sur `location` (`idx_positions_location`) pour accélérer les requêtes spatiales.

4. **Database Export**
   - Use `pg_dump` for backup:
   ```powershell
   pg_dump -U postgres -d fleetdb > backup.sql
   ```

5. **Documentation**
   - Add JSDoc comments to functions
   - Add API documentation

## Running Commands

**Backend (Terminal 1):**
```powershell
cd backend
npm run dev
```

**Frontend (Terminal 2):**
```powershell
cd frontend
npm start
```

## Notes
- Backend runs on port 3001 by default (or `PORT` from `.env`)
- Frontend runs on port 3000
- Database GIST index optimizes spatial queries for PostGIS
- Positions table uses GEOMETRY(POINT, 4326) with SRID 4326 (WGS84)

---
This is the foundation for SIG EIT3 project. Expand features as needed.
