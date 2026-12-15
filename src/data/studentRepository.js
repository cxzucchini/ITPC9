const db = require('../database/db');

const StudentRepository = {
    async findByStudentNumber(studentNumber) {
        const [rows] = await db.execute('SELECT * FROM students WHERE student_number = ?', [studentNumber]);
        return rows[0];
    },
    async findById(id) {
        const [rows] = await db.execute('SELECT * FROM students WHERE student_id = ?', [id]);
        return rows[0];
    },
    async create(student) {
        const { student_number, first_name, last_name, email, password_hash, year_level, section, contact_number } = student;
        const [result] = await db.execute(
            'INSERT INTO students (student_number, first_name, last_name, email, password_hash, year_level, section, contact_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [student_number, first_name, last_name, email, password_hash, year_level, section, contact_number]
        );
        return result.insertId;
    }
};

module.exports = StudentRepository;
