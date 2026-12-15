const db = require('../database/db');

const UserRepository = {
    async findByUsername(username) {
        const [rows] = await db.execute('SELECT * FROM user_accounts WHERE username = ?', [username]);
        return rows[0];
    },
    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM user_accounts WHERE user_id = ?', [id]);
        return rows[0];
    },
    async create(user) {
        const { username, password_hash, role, full_name, email } = user;
        const [result] = await db.execute(
            'INSERT INTO user_accounts (username, password_hash, role, full_name, email) VALUES (?, ?, ?, ?, ?)',
            [username, password_hash, role, full_name, email]
        );
        return result.insertId;
    }
};

module.exports = UserRepository;
