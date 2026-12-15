const bcrypt = require('bcryptjs');
const UserRepository = require('../data/userRepository');
const StudentRepository = require('../data/studentRepository');

const AuthService = {
    async loginUser(username, password) {
        const user = await UserRepository.findByUsername(username);
        if (user && await bcrypt.compare(password, user.password_hash)) {
            return { id: user.user_id, username: user.username, role: user.role, type: 'staff' };
        }
        return null;
    },
    async loginStudent(studentNumber, password) {
        const student = await StudentRepository.findByStudentNumber(studentNumber);
        if (student && await bcrypt.compare(password, student.password_hash)) {
            return { id: student.student_id, username: student.student_number, role: 'Student', type: 'student' };
        }
        return null;
    },
    async registerStudent(studentData) {
        const hashedPassword = await bcrypt.hash(studentData.password, 10);
        return await StudentRepository.create({ ...studentData, password_hash: hashedPassword });
    }
};

module.exports = AuthService;
