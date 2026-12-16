import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Loader } from '../components/Loader';
import { MediaFrame } from '../components/MediaFrame';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const CLINICAL_PILLARS = [
  {
    index: '01',
    title: 'Physician & Outpatient Scheduling',
    summary:
      'Patients discover specialists by department and book appointments online while physicians review, confirm, and manage consultation queues in real time.',
  },
  {
    index: '02',
    title: 'Electronic Medical Records & Prescriptions',
    summary:
      'Structured consultation notes, longitudinal patient histories, diagnoses, and digital prescriptions scoped strictly to authorized clinical roles.',
  },
  {
    index: '03',
    title: 'Central Pharmacy & Inventory Tracking',
    summary:
      'Pharmacists track stock availability, monitor upcoming batch expiries, and record every dispensed prescription with full accountability.',
  },
  {
    index: '04',
    title: 'Clinical Laboratory & Patient Billing',
    summary:
      'Laboratory staff process test requisitions and publish verified diagnostic reports alongside transparent, itemized patient billing statements.',
  },
] as const;

const ROLE_PORTALS = [
  {
    role: 'Administrator',
    scope: 'Hospital-wide governance, doctors, staff, departments, pharmacy, laboratory, billing, and audit reports.',
  },
  {
    role: 'Doctor',
    scope: 'Appointment triage, consultation records, diagnoses, prescriptions, and laboratory test requisitions.',
  },
  {
    role: 'Patient',
    scope: 'Doctor discovery, online appointment booking, personal medical history, prescriptions, lab reports, and bills.',
  },
  {
    role: 'Pharmacist',
    scope: 'Medicine catalog, stock inventory levels, expiry date monitoring, and dispensing history.',
  },
  {
    role: 'Laboratory Staff',
    scope: 'Diagnostic test queue management, status updates, report uploads, and laboratory compliance logs.',
  },
] as const;

export function HomePage() {
  const { health } = useAppContext();
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      {isAuthenticated && user && (
        <div className="border-b border-teal-200 bg-teal-50/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
            <p className="font-medium text-[#0F766E]">
              Signed in as <span className="font-semibold text-[#1E293B]">{user.fullName}</span> (
              {user.role} · {user.department}) — Full MediCore website and clinical portal active.
            </p>
            <Link
              to="/account"
              className="font-semibold text-[#0F766E] hover:underline whitespace-nowrap"
            >
              Open Clinical Workspace →
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#0F766E]">
                MediCore Hospital Management System · MERN Web Platform
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-bold leading-[1.12] tracking-tight text-[#1E293B]">
                Coordinated hospital care, unified from admission to discharge.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B]">
                MediCore connects hospital administrators, doctors, patients, pharmacists, and
                laboratory teams through one secure web platform built on MongoDB, Express, React,
                and Node.js.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {isAuthenticated ? (
                  <Link
                    to="/account"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#115E59] whitespace-nowrap"
                  >
                    <span>Open Portal ({user?.fullName})</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#115E59] whitespace-nowrap"
                  >
                    <span>Log In to Portal</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}

                <Link
                  to="/departments"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#1E293B] hover:text-[#0F766E] transition-colors whitespace-nowrap"
                >
                  <span>Browse Clinical Departments</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-100">
                <MediaFrame
                  src="/src/assets/images/hero_hospital_atrium_1796400328894.jpg"
                  alt="Sunlit architectural atrium and main reception of MediCore hospital"
                  fallbackTitle="MediCore Medical Center"
                  className="h-72 w-full object-cover sm:h-96 lg:h-full"
                />
              </div>
            </div>
          </div>

          {/* 4-column summary strip below the hero split */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-8 lg:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">5</p>
              <p className="mt-1 text-sm text-[#64748B]">Dedicated clinical &amp; patient roles</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">14</p>
              <p className="mt-1 text-sm text-[#64748B]">Indexed Mongoose ODM models</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">13 / 13</p>
              <p className="mt-1 text-sm text-[#64748B]">Full MERN phases &amp; APIs active</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0F766E] tabular-nums">
                {health.loading ? '...' : health.error ? 'Offline' : 'Connected'}
              </p>
              <p className="mt-1 text-sm text-[#64748B]">Express API &amp; MongoDB runtime</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Clinical Capabilities Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#0F766E]">Clinical Operations</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
            Built around real hospital workflows
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Every MediCore workflow maps directly to an Express REST API controller and MongoDB
            collection, keeping clinical records consistent across departments.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            {CLINICAL_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="border-b border-[#E2E8F0] pb-6 last:border-b-0 last:pb-0"
              >
                <h3 className="font-display text-lg font-semibold text-[#1E293B]">
                  <span className="mr-2 font-mono text-sm font-medium text-[#0F766E] tabular-nums">
                    {pillar.index}.
                  </span>
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{pillar.summary}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <figure className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <MediaFrame
                src="/src/assets/images/clinical_diagnostics_lab_1796400330547.jpg"
                alt="Hospital clinical diagnostics laboratory with precision microscope and sample vials"
                fallbackTitle="Clinical Diagnostics Laboratory"
                className="h-56 w-full object-cover"
              />
              <figcaption className="p-5">
                <p className="font-display text-base font-semibold text-[#1E293B]">
                  Diagnostics &amp; Laboratory Integration
                </p>
                <p className="mt-1 text-sm text-[#64748B]">
                  Direct test requisitions from physician consultations to laboratory worklists and
                  verified patient reports.
                </p>
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <MediaFrame
                src="/src/assets/images/pharmacy_clinical_care_1796400330179.jpg"
                alt="Modern hospital central pharmacy counter and organized medication workspace"
                fallbackTitle="Central Hospital Pharmacy"
                className="h-56 w-full object-cover"
              />
              <figcaption className="p-5">
                <p className="font-display text-base font-semibold text-[#1E293B]">
                  Pharmacy Inventory &amp; Dispensing Control
                </p>
                <p className="mt-1 text-sm text-[#64748B]">
                  Batch-level expiry tracking, stock replenishment visibility, and prescription
                  fulfillment records.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Role Portals & Live Backend + Database Verification */}
      <section className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Five Role Portals */}
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#0F766E]">Role-Based Access Control</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1E293B]">
                Five hospital roles, least-privilege access
              </h2>
              <p className="mt-2 text-sm text-[#64748B]">
                Create an account or log in to test server-verified authentication with bcrypt
                password hashing, revocable JWT sessions, and all 14 clinical collections.
              </p>

              <div className="mt-6 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {ROLE_PORTALS.map((item) => (
                  <div
                    key={item.role}
                    className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-4"
                  >
                    <p className="text-sm font-semibold text-[#1E293B] sm:col-span-4">
                      {item.role}
                    </p>
                    <p className="text-sm text-[#64748B] sm:col-span-8">{item.scope}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Server & MongoDB Readiness Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#0F766E]">Live Runtime &amp; Database</p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#1E293B]">
                      Express API &amp; MongoDB Status
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => void health.refresh()}
                    disabled={health.loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${health.loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Verify API</span>
                  </button>
                </div>

                {health.loading && !health.data ? (
                  <Loader label="Checking MediCore API status" />
                ) : health.error ? (
                  <div
                    role="alert"
                    className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <p className="font-medium">Unable to reach /api/v1/health</p>
                    <p className="mt-1 text-red-700">{health.error}</p>
                  </div>
                ) : health.data ? (
                  <dl className="mt-5 space-y-3 border-t border-[#E2E8F0] pt-4 text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#64748B]">Service</dt>
                      <dd className="font-medium text-[#1E293B]">{health.data.service}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#64748B]">MongoDB URI</dt>
                      <dd className="font-mono text-xs text-[#1E293B]">
                        {health.data.database.uri}/{health.data.database.dbName}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#64748B]">Mongoose Models</dt>
                      <dd className="font-mono text-xs text-[#0F766E] tabular-nums">
                        {health.data.database.mongooseModelsCount} Registered Models
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#64748B]">Node Runtime</dt>
                      <dd className="font-mono text-xs text-[#1E293B] tabular-nums">
                        {health.data.nodeVersion}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#64748B]">Database State</dt>
                      <dd className="text-right text-xs font-medium text-[#1E293B]">
                        {health.data.database.connectionState}
                      </dd>
                    </div>
                  </dl>
                ) : null}

                <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                  <Link
                    to="/architecture"
                    className="font-medium text-[#0F766E] hover:underline"
                  >
                    Inspect project files
                  </Link>
                  <Link
                    to="/roadmap"
                    className="font-medium text-[#1E293B] hover:text-[#0F766E]"
                  >
                    View 13-phase roadmap
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
