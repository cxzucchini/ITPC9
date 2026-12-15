const AppointmentRepository = require('../data/appointmentRepository');

const AppointmentService = {
    async bookAppointment(data) {
        // Validation logic can go here
        const appointmentId = await AppointmentRepository.create(data);
        if (data.appointment_type === 'Grade Verification' && data.verification_details) {
            await AppointmentRepository.createGradeVerification({
                appointment_id: appointmentId,
                ...data.verification_details
            });
        }
        return appointmentId;
    },
    async getStudentAppointments(studentId) {
        return await AppointmentRepository.findByStudentId(studentId);
    },
    async getAllAppointments() {
        return await AppointmentRepository.findAll();
    },
    async updateAppointmentStatus(id, status, remarks) {
        return await AppointmentRepository.updateStatus(id, status, remarks);
    }
};

module.exports = AppointmentService;
