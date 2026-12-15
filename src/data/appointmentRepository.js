const db = require('../database/db');

const AppointmentRepository = {
    async create(appointment) {
        const { student_id, dept_head_id, appointment_type, appointment_date, appointment_time, remarks } = appointment;
        const [result] = await db.execute(
            'INSERT INTO appointments (student_id, dept_head_id, appointment_type, appointment_date, appointment_time, remarks) VALUES (?, ?, ?, ?, ?, ?)',
            [student_id, dept_head_id, appointment_type, appointment_date, appointment_time, remarks || null]
        );
        return result.insertId;
    },
    async createGradeVerification(verification) {
        const { appointment_id, subject_code, subject_name, professor_name, semester, academic_year, reason_for_verification } = verification;
        const [result] = await db.execute(
            'INSERT INTO grade_verifications (appointment_id, subject_code, subject_name, professor_name, semester, academic_year, reason_for_verification) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [appointment_id, subject_code, subject_name, professor_name, semester, academic_year, reason_for_verification]
        );
        return result.insertId;
    },
    async findByStudentId(studentId) {
        const [rows] = await db.execute(`
            SELECT a.*, dh.department_name, ua.full_name as head_name 
            FROM appointments a
            JOIN department_heads dh ON a.dept_head_id = dh.dept_head_id
            JOIN user_accounts ua ON dh.user_id = ua.user_id
            WHERE a.student_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `, [studentId]);
        return rows;
    },
    async findAll() {
        const [rows] = await db.execute(`
            SELECT a.*, s.first_name, s.last_name, dh.department_name, ua.full_name as head_name 
            FROM appointments a
            JOIN students s ON a.student_id = s.student_id
            JOIN department_heads dh ON a.dept_head_id = dh.dept_head_id
            JOIN user_accounts ua ON dh.user_id = ua.user_id
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `);
        return rows;
    },
    async updateStatus(id, status, remarks) {
        await db.execute('UPDATE appointments SET status = ?, remarks = ? WHERE appointment_id = ?', [status, remarks, id]);
    }
};

module.exports = AppointmentRepository;
