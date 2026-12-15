const db = require('../database/db');

const RequestRepository = {
    async createBase(request) {
        const { student_id, request_type, submission_date, description } = request;
        const [result] = await db.execute(
            'INSERT INTO requests (student_id, request_type, submission_date, description) VALUES (?, ?, ?, ?)',
            [student_id, request_type, submission_date, description]
        );
        return result.insertId;
    },
    async createSignature(signature) {
        const { request_id, document_name, document_type, urgent_flag } = signature;
        await db.execute(
            'INSERT INTO signature_requests (request_id, document_name, document_type, urgent_flag) VALUES (?, ?, ?, ?)',
            [request_id, document_name, document_type, urgent_flag]
        );
    },
    async createWifi(wifi) {
        const { request_id, student_id, device_mac_address, purpose } = wifi;
        await db.execute(
            'INSERT INTO wifi_voucher_requests (request_id, student_id, device_mac_address, purpose) VALUES (?, ?, ?, ?)',
            [request_id, student_id, device_mac_address, purpose]
        );
    },
    async createInquiry(inquiry) {
        const { request_id, student_id, category, subject, message_body } = inquiry;
        await db.execute(
            'INSERT INTO inquiries (request_id, student_id, category, subject, message_body) VALUES (?, ?, ?, ?, ?)',
            [request_id, student_id, category, subject, message_body]
        );
    },
    async findByStudentId(studentId) {
        const [rows] = await db.execute(`
            SELECT r.* FROM requests r WHERE r.student_id = ? ORDER BY r.submission_date DESC
        `, [studentId]);
        return rows;
    },
    async findAll() {
        const [rows] = await db.execute(`
            SELECT r.*, s.first_name, s.last_name FROM requests r
            JOIN students s ON r.student_id = s.student_id
            ORDER BY r.submission_date DESC
        `);
        return rows;
    },
    async updateStatus(id, status) {
        await db.execute('UPDATE requests SET status = ? WHERE request_id = ?', [status, id]);
    }
};

module.exports = RequestRepository;
