const { Pool } = require('pg');
const pool = new Pool({
    connectionString: 'postgres://fleetuser:Lolo5487@localhost:5432/fleetdb',
});

async function check() {
    try {
        const res = await pool.query("SELECT username FROM users;");
        console.log('Utilisateurs dans la base :', res.rows);
    } catch (err) {
        console.error('Erreur:', err.message);
    } finally {
        await pool.end();
    }
}
check();
