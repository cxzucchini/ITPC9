# BSIT Department Appointment and Inquiry Management System

A web-based system built with Node.js/Express following the **Layered Architecture** pattern, backed by a localhost MySQL database. Students can book appointments (grade verification, consultation, document signature), submit requests (signature, Wi-Fi voucher, inquiries), and track their status — while admins manage everything from a dashboard.

---

## Architecture Layers

| Layer | Folder | Responsibility |
|---|---|---|
| **1. Presentation** | `src/presentation/` | EJS views (UI) + Express routes (`src/app.js`) — forms, dashboards, status badges |
| **2. Business Logic** | `src/business/` | Services — validations, schedule management, status updates |
| **3. Data Access** | `src/data/` | Repositories — all CRUD operations (parameterized SQL) |
| **4. Database** | `src/database/` | MySQL — connection pool, schema, seed data |

**Data flow example** (booking an appointment):
`Browser form` -> `app.js route` -> `appointmentService.js (validates)` -> `appointmentRepository.js (INSERT)` -> `MySQL appointments table` -> response flows back up.

---

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** MySQL (localhost — via WAMP / XAMPP / MySQL Workbench)
- **Templating:** EJS
- **Styling:** Custom CSS design system (`src/public/css/style.css`)
- **Auth:** bcryptjs (password hashing) + express-session (login sessions)

---

## Features

1. Student Registration & Login (role-based: Student / Admin / Dept Head / Staff)
2. Appointment Scheduling — Grade Verification, Consultation, Document Signature
3. Grade Verification sub-form (subject code/name, professor, semester, A.Y., reason)
4. Signature Request (document name/type, urgent flag)
5. General Inquiry submission (category, subject, message)
6. Wi-Fi Voucher Request (MAC address validation, purpose)
7. Request Status Tracking (Pending -> Under Review -> Approved/Rejected -> Completed)
8. Admin Dashboard — stats overview + approve/review/complete/reject actions

---

## How to Run (Setup Instructions)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- A running MySQL server — **WAMP** (start MySQL from the tray icon), **XAMPP**, or MySQL Workbench

### Step 1 — Configure database credentials
Edit the `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASS=          # leave empty if your root has no password (WAMP default)
DB_NAME=bsit_appointment_system
PORT=3000
SESSION_SECRET=any_secret_string
```

### Step 2 — Install dependencies & create the database

```bash
npm install                 # install packages
node src/database/setup.js  # creates the database + all 9 tables from schema.sql
node src/database/seed.js   # seeds Admin + Dept Head accounts
```

### Step 3 — Start the app

```bash
npm start
```

Open **http://localhost:3000** in your browser.

### Demo Logins

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Dept Head | `depthead` | `head123` |
| Student | *self-register* at `/register` | — |

### Troubleshooting
| Problem | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:3306` on login/setup | MySQL isn't running — start it in WAMP/XAMPP |
| `Unknown database 'bsit_appointment_system'` | Run `node src/database/setup.js` |
| `Access denied for user 'root'` | Wrong `DB_PASS` in `.env` — check your MySQL root password |
| Port 3000 already in use | Change `PORT` in `.env`, or close the other app using it |

---

## Folder Structure — Where to Find Things

```text
BSIT-System/
├── package.json                  # Project config + npm scripts (npm start, etc.)
├── .env                          # DB credentials & app port (NOT committed to GitHub)
├── README.md                     # This file
│
└── src/
    ├── app.js                    # ★ START HERE — Express server + all URL routes
    │
    ├── presentation/             # ── LAYER 1: what users see ──
    │   └── views/
    │       ├── login.ejs             # Sign-in page (role toggle: Student vs Staff)
    │       ├── register.ejs          # Student self-registration
    │       ├── dashboard.ejs         # Student dashboard (my appointments + requests)
    │       ├── admin_dashboard.ejs   # Admin dashboard (manage everything)
    │       ├── book_appointment.ejs  # Appointment booking form (3 types)
    │       ├── submit_request.ejs    # Request form (signature / wifi / inquiry)
    │       └── partials/
    │           └── navbar.ejs        # Shared top navigation bar
    │
    ├── business/                 # ── LAYER 2: the rules ──
    │   ├── authService.js            # Login/register logic, password hashing
    │   ├── appointmentService.js     # Booking validation & status updates
    │   └── requestService.js         # Request submission & status updates
    │
    ├── data/                     # ── LAYER 3: database queries ──
    │   ├── userRepository.js         # Staff/admin account queries
    │   ├── studentRepository.js      # Student account queries
    │   ├── appointmentRepository.js  # appointments + grade_verifications tables
    │   └── requestRepository.js      # requests + signature/wifi/inquiry tables
    │
    ├── database/                 # ── LAYER 4: MySQL itself ──
    │   ├── db.js                     # Connection pool (reads .env)
    │   ├── schema.sql                # CREATE DATABASE + all 9 tables (the ERD)
    │   ├── setup.js                  # Run once: executes schema.sql
    │   └── seed.js                   # Run once: creates demo admin/dept head
    │
    └── public/                   # ── Static assets (served as-is) ──
        └── css/
            └── style.css             # Full design system (colors, components)
```

### Navigating the code — quick guide

- **"Where does a form submit go?"** -> search the view's `<form action="...">` in `src/presentation/views/`, then find the matching `app.post(...)` route in `src/app.js`.
- **"Where is the SQL?"** -> every query lives in `src/data/*Repository.js` — never in routes or services (that's the layered separation).
- **"How do I change the color scheme?"** -> edit the `:root` CSS variables at the top of `src/public/css/style.css`.
- **"How do I add a new table?"** -> add it to `src/database/schema.sql`, re-run `node src/database/setup.js`, then add a repository in `src/data/`.

---

## Routes Reference

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/` | — | Redirects to `/login` |
| GET/POST | `/login` | Public | Sign in (Student or Staff role) |
| GET/POST | `/register` | Public | Student self-registration |
| GET | `/dashboard` | Student | Student dashboard |
| GET/POST | `/book-appointment` | Student | Booking form + submit |
| GET/POST | `/submit-request` | Student | Request form + submit |
| GET | `/admin` | Admin/Staff | Admin dashboard |
| POST | `/admin/appointments/:id/status` | Admin/Staff | Update appointment status |
| POST | `/admin/requests/:id/status` | Admin/Staff | Update request status |
| GET | `/logout` | Any | Ends session |

---

## Database Schema (9 tables)

`user_accounts` (staff/admin) · `students` · `department_heads` · `appointments` · `grade_verifications` · `requests` · `signature_requests` · `wifi_voucher_requests` · `inquiries`

Full ERD-style definitions with foreign keys: see [`src/database/schema.sql`](src/database/schema.sql).

---

## Security Notes

- Passwords are hashed with bcrypt (never stored in plain text)
- All SQL uses parameterized queries (SQL-injection safe)
- Sessions expire on browser close; auth-gated routes redirect to login
- `.env` is git-ignored — never commit real credentials
