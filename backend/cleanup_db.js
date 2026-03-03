const { Pool } = require('pg');
require('dotenv').config({ path: './backend/.env' });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function cleanup() {
    try {
        console.log('--- Nettoyage de la base de données ---');

        // 1. Supprimer toutes les positions qui sont dans l'eau (Latitude < 5.3)
        const delRes = await pool.query("DELETE FROM positions WHERE ST_Y(location) < 5.3");
        console.log(`${delRes.rowCount} positions "marines" supprimées.`);

        // 2. Mettre à jour les véhicules existants avec une position sur terre s'ils n'en ont plus
        const vehRes = await pool.query("SELECT id FROM vehicles");
        for (const v of vehRes.rows) {
            const posCheck = await pool.query("SELECT id FROM positions WHERE vehicle_id = $1", [v.id]);
            if (posCheck.rowCount === 0) {
                console.log(`Re-localisation du véhicule ID ${v.id} sur la terre ferme...`);
                const lat = 5.6 + Math.random() * 1.5;
                const lon = -5.5 + Math.random() * 2.0;
                await pool.query(
                    "INSERT INTO positions (vehicle_id, location, recorded_at) VALUES ($1, ST_SetSRID(ST_MakePoint($2, $3), 4326), NOW())",
                    [v.id, lon, lat]
                );
            }
        }

        console.log('Nettoyage terminé !');
        process.exit(0);
    } catch (err) {
        console.error('Erreur:', err);
        process.exit(1);
    }
}

cleanup();
