const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const app = express();

// Template helpers available in all EJS views
app.locals.statusBadge = (s) => ({
    'Pending': 'badge-pending',
    'Approved': 'badge-approved',
    'Completed': 'badge-completed',
    'Under Review': 'badge-review',
    'Rejected': 'badge-rejected',
    'Cancelled': 'badge-cancelled'
}[s] || 'badge-pending');
app.locals.fmtDate = (d) => d ? new Date(d).toISOString().slice(0, 10) : '';
app.locals.fmtTime = (t) => {
    if (t == null) return '';
    if (typeof t === 'string') return t.slice(0, 5);
    try { return new Date(t).toISOString().slice(11, 16); } catch (e) { return String(t); }
};

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'presentation', 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: true
}));

// Mock middleware to check auth
const requireAuth = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
};

// Controllers / Routes
const AuthService = require('./business/authService');
const AppointmentService = require('./business/appointmentService');
const RequestService = require('./business/requestService');

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
    const { username, password, role } = req.body;
    let user = null;
    if (role === 'Student') {
        user = await AuthService.loginStudent(username, password);
    } else {
        user = await AuthService.loginUser(username, password);
    }

    if (user) {
        req.session.user = user;
        if (user.role === 'Student') {
            res.redirect('/dashboard');
        } else {
            res.redirect('/admin');
        }
    } else {
        res.render('login', { error: 'Invalid credentials' });
    }
});

app.get('/register', (req, res) => {
    res.render('register', { error: null });
});

app.post('/register', async (req, res) => {
    try {
        await AuthService.registerStudent(req.body);
        res.redirect('/login');
    } catch (e) {
        res.render('register', { error: 'Registration failed: ' + e.message });
    }
});

app.get('/dashboard', requireAuth, async (req, res) => {
    if (req.session.user.role !== 'Student') return res.redirect('/admin');
    const appointments = await AppointmentService.getStudentAppointments(req.session.user.id);
    const requests = await RequestService.getStudentRequests(req.session.user.id);
    res.render('dashboard', { user: req.session.user, appointments, requests });
});

app.get('/admin', requireAuth, async (req, res) => {
    if (req.session.user.role === 'Student') return res.redirect('/dashboard');
    const appointments = await AppointmentService.getAllAppointments();
    const requests = await RequestService.getAllRequests();
    res.render('admin_dashboard', { user: req.session.user, appointments, requests });
});

app.get('/book-appointment', requireAuth, (req, res) => {
    res.render('book_appointment', { user: req.session.user });
});

app.post('/book-appointment', requireAuth, async (req, res) => {
    const data = {
        student_id: req.session.user.id,
        dept_head_id: 1, // Default for now
        appointment_type: req.body.appointment_type,
        appointment_date: req.body.appointment_date,
        appointment_time: req.body.appointment_time,
        remarks: req.body.remarks || req.body.reason_for_verification || null,
        verification_details: req.body.appointment_type === 'Grade Verification' ? {
            subject_code: req.body.subject_code,
            subject_name: req.body.subject_name,
            professor_name: req.body.professor_name,
            semester: req.body.semester,
            academic_year: req.body.academic_year,
            reason_for_verification: req.body.reason_for_verification
        } : null
    };
    await AppointmentService.bookAppointment(data);
    res.redirect('/dashboard');
});

app.get('/submit-request', requireAuth, (req, res) => {
    res.render('submit_request', { user: req.session.user });
});

app.post('/submit-request', requireAuth, async (req, res) => {
    const data = {
        student_id: req.session.user.id,
        request_type: req.body.request_type,
        submission_date: new Date().toISOString().slice(0, 10),
        description: req.body.description,
        signature_details: req.body.request_type === 'Signature' ? {
            document_name: req.body.document_name,
            document_type: req.body.document_type,
            urgent_flag: req.body.urgent_flag === 'on'
        } : null,
        wifi_details: req.body.request_type === 'WiFi Voucher' ? {
            device_mac_address: req.body.device_mac_address,
            purpose: req.body.purpose
        } : null,
        inquiry_details: req.body.request_type === 'Inquiry' ? {
            category: req.body.category,
            subject: req.body.subject,
            message_body: req.body.message_body
        } : null
    };
    await RequestService.submitRequest(data);
    res.redirect('/dashboard');
});

app.post('/admin/appointments/:id/status', requireAuth, async (req, res) => {
    if (req.session.user.role === 'Student') return res.redirect('/dashboard');
    const { status } = req.body;
    const allowed = ['Pending', 'Approved', 'Completed', 'Cancelled'];
    if (allowed.includes(status)) {
        await AppointmentService.updateAppointmentStatus(req.params.id, status, req.body.remarks || null);
    }
    res.redirect('/admin');
});

app.post('/admin/requests/:id/status', requireAuth, async (req, res) => {
    if (req.session.user.role === 'Student') return res.redirect('/dashboard');
    const { status } = req.body;
    const allowed = ['Pending', 'Under Review', 'Approved', 'Completed', 'Rejected'];
    if (allowed.includes(status)) {
        await RequestService.updateRequestStatus(req.params.id, status);
    }
    res.redirect('/admin');
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
