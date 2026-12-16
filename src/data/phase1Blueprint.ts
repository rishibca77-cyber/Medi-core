export type ArchitectureLayer = 'All' | 'Backend' | 'Frontend' | 'Configuration';

export interface ArchitectureModuleEntry {
  id: string;
  path: string;
  layer: Exclude<ArchitectureLayer, 'All'>;
  responsibility: string;
  phase: string;
  state: 'Initialized' | 'Reserved';
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  layer: string;
  deliverables: string;
  status: 'Completed' | 'Up Next' | 'Planned';
}

export const PHASE_1_MODULES: ArchitectureModuleEntry[] = [
  {
    id: 'server-entry',
    path: 'server.ts',
    layer: 'Backend',
    responsibility:
      'Full-stack entry point connecting to mongodb://localhost:27017/medicore_hms, seeding collections, and serving Express + Vite on port 3000',
    phase: 'Phase 1',
    state: 'Initialized',
  },
  {
    id: 'backend-db',
    path: 'backend/config/db.ts',
    layer: 'Backend',
    responsibility:
      'Mongoose connection manager for mongodb://localhost:27017 with automatic resilient fallback when mongod is offline',
    phase: 'Phase 2',
    state: 'Initialized',
  },
  {
    id: 'backend-models',
    path: 'backend/models/index.ts',
    layer: 'Backend',
    responsibility:
      '14 Mongoose ODM models (User, Department, Doctor, Patient, Staff, Appointment, MedicalRecord, Prescription, Medicine, Inventory, LabTest, Bill, Payment, AuditLog)',
    phase: 'Phase 2',
    state: 'Initialized',
  },
  {
    id: 'backend-auth-ctrl',
    path: 'backend/controllers/authController.ts',
    layer: 'Backend',
    responsibility:
      'Email/password registration, login, idempotent logout with JTI revocation, and HttpOnly session cookie persistence',
    phase: 'Phase 3',
    state: 'Initialized',
  },
  {
    id: 'backend-hms-ctrl',
    path: 'backend/controllers/hmsController.ts',
    layer: 'Backend',
    responsibility:
      'Complete REST API controllers for departments, doctors, patients, staff, appointments, EMR, prescriptions, pharmacy inventory, lab tests, billing, and audit logs',
    phase: 'Phases 4–8',
    state: 'Initialized',
  },
  {
    id: 'backend-hms-repo',
    path: 'backend/services/hmsRepository.ts',
    layer: 'Backend',
    responsibility:
      'Dual-mode data access layer executing live Mongoose queries against mongodb://localhost:27017 with in-memory parity',
    phase: 'Phases 2–8',
    state: 'Initialized',
  },
  {
    id: 'backend-auth-mw',
    path: 'backend/middleware/authMiddleware.ts',
    layer: 'Backend',
    responsibility:
      'Bearer JWT and CSRF-verified HttpOnly cookie authentication plus role-based access control (RBAC) guards',
    phase: 'Phase 3',
    state: 'Initialized',
  },
  {
    id: 'backend-error-mw',
    path: 'backend/middleware/errorMiddleware.ts',
    layer: 'Backend',
    responsibility:
      'Centralized API 404 handler and structured error normalizer for ApiError, Mongoose, and JWT exceptions',
    phase: 'Phase 1',
    state: 'Initialized',
  },
  {
    id: 'frontend-api',
    path: 'src/services/api.ts',
    layer: 'Frontend',
    responsibility:
      'Centralized Axios client with credentials, Bearer token interceptor, and typed methods for auth and all 14 HMS modules',
    phase: 'Phase 9',
    state: 'Initialized',
  },
  {
    id: 'frontend-auth-context',
    path: 'src/context/AuthContext.tsx',
    layer: 'Frontend',
    responsibility:
      'React Context managing automatic session restoration on reload, login, registration, profile verification, and logout',
    phase: 'Phase 9',
    state: 'Initialized',
  },
  {
    id: 'frontend-portal',
    path: 'src/pages/AccountPage.tsx',
    layer: 'Frontend',
    responsibility:
      'Interactive multi-role Hospital Management Portal with live CRUD forms for appointments, EMR, pharmacy inventory, lab tests, and billing',
    phase: 'Phases 10–11',
    state: 'Initialized',
  },
  {
    id: 'config-env-example',
    path: '.env.example',
    layer: 'Configuration',
    responsibility:
      'Environment configuration pre-pointed to mongodb://localhost:27017 and medicore_hms for local Antigravity IDE execution',
    phase: 'Phase 1',
    state: 'Initialized',
  },
  {
    id: 'config-readme',
    path: 'README.md',
    layer: 'Configuration',
    responsibility:
      'Antigravity IDE & laptop setup guide, MongoDB local connection instructions, and REST API documentation',
    phase: 'Phase 13',
    state: 'Initialized',
  },
];

export const MEDICORE_ROADMAP: RoadmapPhase[] = [
  {
    phase: 1,
    title: 'Project Initialization & Environment Setup',
    layer: 'Full-Stack Foundation',
    deliverables: 'Modular MERN folders, Express security middleware, Axios client, .env.example',
    status: 'Completed',
  },
  {
    phase: 2,
    title: 'MongoDB Connection (mongodb://localhost:27017) & 14 Models',
    layer: 'Database Layer',
    deliverables:
      'config/db.ts plus 14 indexed Mongoose schemas (User, Doctor, Patient, Department, Appointment, EMR, Prescription, Medicine, Inventory, LabTest, Bill, Payment, Staff, AuditLog)',
    status: 'Completed',
  },
  {
    phase: 3,
    title: 'Authentication & Role-Based Authorization',
    layer: 'Security & Auth',
    deliverables:
      'bcryptjs password hashing, JWT Bearer + HttpOnly session cookies, idempotent logout revocation, RBAC middleware',
    status: 'Completed',
  },
  {
    phase: 4,
    title: 'Admin Backend Controllers & APIs',
    layer: 'Backend API',
    deliverables:
      'CRUD endpoints for departments, doctors, staff, analytics aggregation, and audit log queries',
    status: 'Completed',
  },
  {
    phase: 5,
    title: 'Doctor & Patient Backend APIs',
    layer: 'Backend API',
    deliverables:
      'Doctor directory, availability schedules, patient registration, and public clinical directory API',
    status: 'Completed',
  },
  {
    phase: 6,
    title: 'Appointment & Medical Record APIs',
    layer: 'Clinical API',
    deliverables:
      'Appointment booking, status transitions (Accept/Complete/Cancel), longitudinal EMR creation, and vitals tracking',
    status: 'Completed',
  },
  {
    phase: 7,
    title: 'Pharmacy & Inventory APIs',
    layer: 'Pharmacy API',
    deliverables:
      'Medicine catalog, stock restock/dispense adjustments, batch expiry tracking, and prescription fulfillment',
    status: 'Completed',
  },
  {
    phase: 8,
    title: 'Laboratory & Billing APIs',
    layer: 'Lab & Finance API',
    deliverables:
      'Lab test requisitions, result verification uploads, itemized patient invoices, and payment receipts',
    status: 'Completed',
  },
  {
    phase: 9,
    title: 'React Frontend Architecture & AuthContext',
    layer: 'Frontend Core',
    deliverables:
      'AuthContext with automatic session restoration on reload, ProtectedRoute, Navbar, Footer, and Login/Register pages',
    status: 'Completed',
  },
  {
    phase: 10,
    title: 'Role-Based Hospital Workspaces',
    layer: 'Frontend UI',
    deliverables:
      'Interactive workspaces for Overview & Audit, Appointments & EMR, Prescriptions & Pharmacy, Laboratory Tests, and Billing',
    status: 'Completed',
  },
  {
    phase: 11,
    title: 'Frontend & Backend End-to-End Integration',
    layer: 'Integration',
    deliverables:
      'All forms, tables, and actions wired directly to live /api/v1/auth/* and /api/v1/hms/* endpoints',
    status: 'Completed',
  },
  {
    phase: 12,
    title: 'API Testing, Security Hardening & Bug Fixing',
    layer: 'QA & Security',
    deliverables:
      'Automated Node unit test suite (node:test) and headless browser E2E verification across desktop and mobile',
    status: 'Completed',
  },
  {
    phase: 13,
    title: 'Antigravity IDE Local Setup & Documentation',
    layer: 'Release',
    deliverables:
      'Complete README.md, local MongoDB (mongodb://localhost:27017) configuration, and production build support',
    status: 'Completed',
  },
];

export function filterArchitectureModules(
  modules: ArchitectureModuleEntry[],
  layer: ArchitectureLayer,
  searchQuery: string
): ArchitectureModuleEntry[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return modules.filter((item) => {
    const matchesLayer = layer === 'All' || item.layer === layer;
    if (!matchesLayer) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.path.toLowerCase().includes(normalizedQuery) ||
      item.responsibility.toLowerCase().includes(normalizedQuery) ||
      item.layer.toLowerCase().includes(normalizedQuery) ||
      item.phase.toLowerCase().includes(normalizedQuery)
    );
  });
}
