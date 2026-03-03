const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function run() {
    try {
        const hash = await bcrypt.hash('admin', 10);
        await pool.query("DELETE FROM users WHERE username = 'admin'");
        await pool.query("INSERT INTO users(username, password_hash) VALUES($1, $2)", ['admin', hash]);
        console.log('Utilisateur admin créé avec succès (admin / admin)');
        process.exit(0);
    } catch (err) {
        console.error('Erreur:', err.message);
        process.exit(1);
    }
}

run();
