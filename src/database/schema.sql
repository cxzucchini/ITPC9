CREATE DATABASE IF NOT EXISTS bsit_appointment_system;
USE bsit_appointment_system;

-- 1. USER_ACCOUNT
CREATE TABLE IF NOT EXISTS user_accounts (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'DeptHead', 'Staff') NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. STUDENT
CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    student_number VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    year_level INT NOT NULL,
    section VARCHAR(10) NOT NULL,
    contact_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. DEPARTMENT_HEAD
CREATE TABLE IF NOT EXISTS department_heads (
    dept_head_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    department_name VARCHAR(100) NOT NULL,
    office_room VARCHAR(50),
    consultation_hours VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES user_accounts(user_id) ON DELETE CASCADE
);

-- 4. APPOINTMENT
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    dept_head_id INT NOT NULL,
    appointment_type ENUM('Grade Verification', 'Consultation', 'Signature') NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status ENUM('Pending', 'Approved', 'Completed', 'Cancelled') DEFAULT 'Pending',
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (dept_head_id) REFERENCES department_heads(dept_head_id) ON DELETE CASCADE
);

-- 5. GRADE_VERIFICATION
CREATE TABLE IF NOT EXISTS grade_verifications (
    verification_id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    subject_code VARCHAR(20) NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    professor_name VARCHAR(100) NOT NULL,
    semester VARCHAR(20) NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    reason_for_verification TEXT,
    verification_status VARCHAR(50),
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE
);

-- 6. REQUEST
CREATE TABLE IF NOT EXISTS requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    request_type ENUM('Signature', 'WiFi Voucher', 'Inquiry', 'Consultation') NOT NULL,
    submission_date DATE NOT NULL,
    description TEXT,
    status ENUM('Pending', 'Under Review', 'Approved', 'Completed', 'Rejected') DEFAULT 'Pending',
    assigned_staff_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_staff_id) REFERENCES user_accounts(user_id) ON DELETE SET NULL
);

-- 7. SIGNATURE_REQUEST
CREATE TABLE IF NOT EXISTS signature_requests (
    signature_req_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    document_name VARCHAR(255) NOT NULL,
    document_type VARCHAR(100),
    file_path VARCHAR(255),
    urgent_flag BOOLEAN DEFAULT FALSE,
    signing_status ENUM('Pending', 'Signed', 'Rejected') DEFAULT 'Pending',
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE CASCADE
);

-- 8. WIFI_VOUCHER_REQUEST
CREATE TABLE IF NOT EXISTS wifi_voucher_requests (
    voucher_req_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    student_id INT NOT NULL,
    device_mac_address VARCHAR(17) NOT NULL,
    purpose TEXT,
    voucher_code VARCHAR(50),
    status ENUM('Pending', 'Issued', 'Expired') DEFAULT 'Pending',
    issue_date DATE,
    expiry_date DATE,
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- 9. INQUIRY
CREATE TABLE IF NOT EXISTS inquiries (
    inquiry_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    student_id INT NOT NULL,
    category VARCHAR(50),
    subject VARCHAR(255),
    message_body TEXT,
    response_text TEXT,
    responded_by_staff_id INT,
    response_date TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES requests(request_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (responded_by_staff_id) REFERENCES user_accounts(user_id) ON DELETE SET NULL
);
