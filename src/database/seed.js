const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        multipleStatements: true
    });

    try {
        console.log('Seeding initial data...');
        const passwordHash = await bcrypt.hash('admin123', 10);

        // 1. Insert Admin
        await connection.execute(`
            INSERT IGNORE INTO user_accounts (username, password_hash, role, full_name, email)
            VALUES ('admin', ?, 'Admin', 'System Administrator', 'admin@bsit.edu')
        `, [passwordHash]);

        // 2. Insert Dept Head User
        const headPass = await bcrypt.hash('head123', 10);
        const [result] = await connection.execute(`
            INSERT IGNORE INTO user_accounts (username, password_hash, role, full_name, email)
            VALUES ('depthead', ?, 'DeptHead', 'Dr. John Doe', 'head@bsit.edu')
        `, [headPass]);

        let headUserId = result.insertId;
        if (!headUserId) {
            const [rows] = await connection.execute('SELECT user_id FROM user_accounts WHERE username = "depthead"');
            headUserId = rows[0].user_id;
        }

        // 3. Insert Dept Head Details
        await connection.execute(`
            INSERT IGNORE INTO department_heads (dept_head_id, user_id, department_name, office_room, consultation_hours)
            VALUES (1, ?, 'Information Technology', 'Room 301', 'Mon-Fri 1:00 PM - 3:00 PM')
            ON DUPLICATE KEY UPDATE user_id = ?
        `, [headUserId, headUserId]);

        console.log('Seeding completed successfully!');
    } catch (err) {
        console.error('Seeding failed:', err);
    } finally {
        await connection.end();
    }
}

seed();
