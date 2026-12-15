const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function setup() {
    console.log('Connecting to MySQL server...');
    let connection;
    try {
        // Connect without database selected to create it
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            multipleStatements: true
        });

        console.log('Reading schema.sql...');
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        await connection.query(schemaSql);
        console.log('Database and tables created successfully!');

    } catch (err) {
        console.error('Database setup failed:', err.message);
        console.log('\nPlease make sure your MySQL server (e.g. XAMPP) is running and your .env credentials are correct.');
    } finally {
        if (connection) await connection.end();
    }
}

setup();
