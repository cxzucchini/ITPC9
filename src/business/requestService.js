const RequestRepository = require('../data/requestRepository');

const RequestService = {
    async submitRequest(data) {
        const requestId = await RequestRepository.createBase(data);
        if (data.request_type === 'Signature') {
            await RequestRepository.createSignature({ request_id: requestId, ...data.signature_details });
        } else if (data.request_type === 'WiFi Voucher') {
            await RequestRepository.createWifi({ request_id: requestId, student_id: data.student_id, ...data.wifi_details });
        } else if (data.request_type === 'Inquiry') {
            await RequestRepository.createInquiry({ request_id: requestId, student_id: data.student_id, ...data.inquiry_details });
        }
        return requestId;
    },
    async getStudentRequests(studentId) {
        return await RequestRepository.findByStudentId(studentId);
    },
    async getAllRequests() {
        return await RequestRepository.findAll();
    },
    async updateRequestStatus(id, status) {
        return await RequestRepository.updateStatus(id, status);
    }
};

module.exports = RequestService;
