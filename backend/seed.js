const { Pool } = require('pg');
require('dotenv').config({ path: './.env' });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function seed() {
    try {
        console.log('Connexion à la base de données...');

        // 1. Ajouter le véhicule avec la plaque demandée
        const vehicleRes = await pool.query(
            "INSERT INTO vehicles (name, plate) VALUES ($1, $2) ON CONFLICT (plate) DO UPDATE SET name = $1 RETURNING id",
            ["Camion Test 6144HE01", "6144HE01"]
        );
        const vehicleId = vehicleRes.rows[0].id;
        console.log(`Véhicule 6144HE01 (ID: ${vehicleId}) prêt.`);
        // 2. Supprimer les anciennes positions de test pour ce véhicule (optionnel, pour rester propre)
        await pool.query("DELETE FROM positions WHERE vehicle_id = $1", [vehicleId]);

        // 3. Ajouter des positions de test en Côte d'Ivoire (Abidjan)
        // Abidjan est environ à Lat 5.36, Lon -4.00
        const positions = [
            { lat: 5.3600, lon: -4.0083 }, // Plateau
            { lat: 5.3484, lon: -4.0305 }, // Treichville
            { lat: 5.3900, lon: -3.9800 }  // Cocody
        ];

        for (const pos of positions) {
            await pool.query(
                "INSERT INTO positions (vehicle_id, location, recorded_at) VALUES ($1, ST_SetSRID(ST_MakePoint($2, $3), 4326), NOW())",
                [vehicleId, pos.lon, pos.lat]
            );
        }

        console.log('3 positions de test ajoutées en Côte d\'Ivoire (Abidjan).');
        console.log('Terminé ! Testez avec Lat: 5.36, Lon: -4.01 et un rayon de 5000m.');

    } catch (err) {
        console.error('Erreur:', err);
    } finally {
        await pool.end();
    }
}

seed();
