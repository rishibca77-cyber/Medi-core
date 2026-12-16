# MediCore – Advanced Hospital Management System (MERN Stack)

Enterprise-grade Hospital Management System built on the **MERN Stack** (**MongoDB + Mongoose ODM, Express.js, React 19 + Vite, Node.js**) configured to run seamlessly on your laptop in **Antigravity IDE / VS Code** with local MongoDB (`mongodb://localhost:27017`).

---

## 1. Quick Start on Laptop (Antigravity IDE / VS Code)

### Prerequisites
- **Node.js** `v20+` (or `v22+`)
- **MongoDB Community Server** running locally on `mongodb://localhost:27017` (if `mongod` is not running yet, MediCore automatically falls back to an in-memory MongoDB store so the app still boots and works immediately).

### Step-by-Step Commands

```bash
# 1. Install all dependencies
npm install

# 2. Copy the environment configuration (pre-configured for mongodb://localhost:27017)
cp .env.example .env

# 3. Run the unit & integration test suite
npm test

# 4. Start the full-stack Express + Vite server on http://localhost:3000
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## 2. Database Configuration (`mongodb://localhost:27017`)

In `.env` (copied from `.env.example`):

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=medicore_hms
```

On server startup (`server.ts` -> `backend/config/db.ts`), Mongoose connects to `mongodb://localhost:27017` using the `medicore_hms` database and automatically seeds initial fictional hospital records if the collections are empty across all **14 Mongoose models**:
1. `User` (`backend/models/User.ts`)
2. `Department` (`backend/models/Department.ts`)
3. `Doctor` (`backend/models/Doctor.ts`)
4. `Patient` (`backend/models/Patient.ts`)
5. `Staff` (`backend/models/Staff.ts`)
6. `Appointment` (`backend/models/Appointment.ts`)
7. `MedicalRecord` (`backend/models/MedicalRecord.ts`)
8. `Prescription` (`backend/models/Prescription.ts`)
9. `Medicine` (`backend/models/Medicine.ts`)
10. `Inventory` (`backend/models/Inventory.ts`)
11. `LabTest` (`backend/models/LabTest.ts`)
12. `Bill` (`backend/models/Bill.ts`)
13. `Payment` (`backend/models/Payment.ts`)
14. `AuditLog` (`backend/models/AuditLog.ts`)

---

## 3. REST API Reference (`/api/v1`)

### Health & Public Directory
- `GET /api/v1/health` — Live server, Node runtime, and MongoDB (`mongodb://localhost:27017`) connection state.
- `GET /api/v1/hms/directory` — Public hospital departments and specialist doctors directory.

### Authentication (`/api/v1/auth`)
- `GET /api/v1/auth/status` — Checks first-run admin bootstrap status and lists registered accounts in the current database.
- `POST /api/v1/auth/register` — Creates a new account (`admin`, `doctor`, `patient`, `pharmacist`, `lab_staff`) hashed with `bcryptjs`, returns a JWT access token, and sets an `HttpOnly` session cookie.
- `POST /api/v1/auth/login` — Authenticates email & password, returns a JWT access token, and sets an `HttpOnly` session cookie.
- `GET /api/v1/auth/me` — Returns the currently authenticated user profile (via `Authorization: Bearer` header or `HttpOnly` cookie).
- `POST /api/v1/auth/logout` — Revokes the active JWT identifier (`jti`) on the server and clears the `HttpOnly` session cookie.

### Hospital Management Modules (`/api/v1/hms` — Protected)
- `GET /api/v1/hms/overview` — Full hospital analytics, KPIs, and collections.
- `POST /api/v1/hms/departments` — Create a clinical or diagnostic department.
- `POST /api/v1/hms/doctors` — Onboard a physician.
- `POST /api/v1/hms/patients` — Register a patient record.
- `POST /api/v1/hms/staff` — Add a hospital staff member.
- `POST /api/v1/hms/appointments` — Book an outpatient appointment.
- `PATCH /api/v1/hms/appointments/:id/status` — Update appointment status (`Accepted`, `Completed`, `Cancelled`).
- `POST /api/v1/hms/medical-records` — Add an Electronic Medical Record (EMR) with vitals and diagnosis.
- `POST /api/v1/hms/prescriptions` — Issue a digital prescription.
- `PATCH /api/v1/hms/prescriptions/:id/dispense` — Dispense a prescription from the pharmacy.
- `POST /api/v1/hms/medicines` — Add a medicine batch to pharmacy inventory.
- `PATCH /api/v1/hms/medicines/:id/stock` — Restock or dispense medicine inventory units.
- `POST /api/v1/hms/lab-tests` — Request a diagnostic laboratory test.
- `PATCH /api/v1/hms/lab-tests/:id` — Update laboratory test status and publish verified results.
- `POST /api/v1/hms/bills` — Create an itemized patient invoice.
- `POST /api/v1/hms/bills/:id/pay` — Record an invoice payment and generate a payment receipt.
