import { LogOut, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader } from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import {
  extractApiErrorMessage,
  hmsService,
  type HmsOverviewData,
  type UserRole,
} from '../services/api';

const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  admin: 'Administrator',
  doctor: 'Doctor',
  patient: 'Patient',
  pharmacist: 'Pharmacist',
  lab_staff: 'Laboratory Staff',
};

type WorkspaceTab =
  | 'overview'
  | 'appointments'
  | 'pharmacy'
  | 'laboratory'
  | 'billing';

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview & Audit' },
  { id: 'appointments', label: 'Appointments & EMR' },
  { id: 'pharmacy', label: 'Prescriptions & Pharmacy' },
  { id: 'laboratory', label: 'Laboratory Tests' },
  { id: 'billing', label: 'Billing & Directory' },
];

export function AccountPage() {
  const { user, isSubmitting, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [hmsData, setHmsData] = useState<HmsOverviewData | null>(null);
  const [loadingHms, setLoadingHms] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Appointment Form state
  const [aptPatientName, setAptPatientName] = useState('');
  const [aptDoctorName, setAptDoctorName] = useState('Dr. Elena Vance');
  const [aptDepartment, setAptDepartment] = useState('Cardiology & Vascular Care');
  const [aptDate, setAptDate] = useState('2026-12-10');
  const [aptTimeSlot, setAptTimeSlot] = useState('10:30 AM');
  const [aptReason, setAptReason] = useState('');

  // EMR Form state
  const [emrPatientName, setEmrPatientName] = useState('Arthur Pendelton');
  const [emrDiagnosis, setEmrDiagnosis] = useState('');
  const [emrBp, setEmrBp] = useState('122/78 mmHg');
  const [emrNotes, setEmrNotes] = useState('');

  // Prescription Form state
  const [rxPatientName, setRxPatientName] = useState('Arthur Pendelton');
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxMedicine, setRxMedicine] = useState('Amlodipine Besylate 5mg');
  const [rxDosage, setRxDosage] = useState('5 mg');
  const [rxFrequency, setRxFrequency] = useState('Once daily');

  // Lab Requisition Form state
  const [labPatientName, setLabPatientName] = useState('Arthur Pendelton');
  const [labTestName, setLabTestName] = useState('');
  const [labCategory, setLabCategory] = useState('Biochemistry');
  const [labPriority, setLabPriority] = useState('Routine');

  // Invoice Form state
  const [billPatientName, setBillPatientName] = useState('Arthur Pendelton');
  const [billDescription, setBillDescription] = useState('');
  const [billAmount, setBillAmount] = useState('180');

  const loadHmsData = useCallback(async () => {
    setLoadingHms(true);
    try {
      const envelope = await hmsService.getOverview();
      setHmsData(envelope.data);
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    } finally {
      setLoadingHms(false);
    }
  }, []);

  useEffect(() => {
    void loadHmsData();
  }, [loadHmsData]);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'pharmacist') setActiveTab('pharmacy');
    else if (user.role === 'lab_staff') setActiveTab('laboratory');
    else if (user.role === 'doctor' || user.role === 'patient') setActiveTab('appointments');
  }, [user]);

  if (!user) {
    return null;
  }

  const handleVerifySession = async () => {
    setVerifying(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await refreshProfile();
      await loadHmsData();
      setStatusMessage('Session verified with GET /api/v1/auth/me using your active JWT.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    } finally {
      setVerifying(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleBookAppointment = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!aptReason.trim()) {
      setErrorMessage('Enter a consultation reason to book the appointment.');
      return;
    }
    try {
      await hmsService.createAppointment({
        patientName: aptPatientName.trim() || user.fullName,
        patientEmail: user.email,
        doctorName: aptDoctorName,
        department: aptDepartment,
        appointmentDate: aptDate,
        timeSlot: aptTimeSlot,
        reason: aptReason.trim(),
      });
      setAptReason('');
      await loadHmsData();
      setStatusMessage('Appointment booked and saved to the database.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleAppointmentStatus = async (
    id: string,
    status: 'Accepted' | 'Completed' | 'Cancelled'
  ) => {
    setErrorMessage(null);
    try {
      await hmsService.updateAppointmentStatus(id, status);
      await loadHmsData();
      setStatusMessage(`Appointment status updated to ${status}.`);
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleAddMedicalRecord = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!emrDiagnosis.trim() || !emrNotes.trim()) {
      setErrorMessage('Diagnosis and clinical notes are required.');
      return;
    }
    try {
      await hmsService.createMedicalRecord({
        patientName: emrPatientName,
        diagnosis: emrDiagnosis.trim(),
        symptoms: 'Recorded during consultation',
        bloodPressure: emrBp,
        heartRateBpm: 72,
        temperatureC: 36.8,
        spo2Percent: 98,
        clinicalNotes: emrNotes.trim(),
      });
      setEmrDiagnosis('');
      setEmrNotes('');
      await loadHmsData();
      setStatusMessage('Electronic medical record added.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleIssuePrescription = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!rxDiagnosis.trim()) {
      setErrorMessage('Enter a clinical diagnosis for the prescription.');
      return;
    }
    try {
      await hmsService.createPrescription({
        patientName: rxPatientName,
        diagnosis: rxDiagnosis.trim(),
        medicineName: rxMedicine,
        dosage: rxDosage,
        frequency: rxFrequency,
        durationDays: 14,
        quantity: 14,
        instructions: 'Take after meals with water.',
      });
      setRxDiagnosis('');
      await loadHmsData();
      setStatusMessage('Digital prescription issued.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleDispensePrescription = async (id: string) => {
    setErrorMessage(null);
    try {
      await hmsService.dispensePrescription(id);
      await loadHmsData();
      setStatusMessage('Prescription marked as dispensed by pharmacy.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleAdjustStock = async (id: string, delta: number) => {
    setErrorMessage(null);
    try {
      await hmsService.adjustMedicineStock(
        id,
        delta,
        delta > 0 ? 'Pharmacy batch restock' : 'Clinical unit dispense'
      );
      await loadHmsData();
      setStatusMessage(`Inventory stock updated (${delta > 0 ? `+${delta}` : delta} units).`);
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleOrderLabTest = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!labTestName.trim()) {
      setErrorMessage('Enter a diagnostic test name.');
      return;
    }
    try {
      await hmsService.createLabTest({
        patientName: labPatientName,
        testName: labTestName.trim(),
        category: labCategory,
        priority: labPriority,
        referenceRange: 'Standard adult reference interval',
      });
      setLabTestName('');
      await loadHmsData();
      setStatusMessage('Laboratory test requisition submitted.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleCompleteLabTest = async (id: string) => {
    setErrorMessage(null);
    try {
      await hmsService.updateLabTest(
        id,
        'Completed',
        'Parameters within normal clinical reference range; verified by pathology.'
      );
      await loadHmsData();
      setStatusMessage('Laboratory test completed and results published.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handleCreateInvoice = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!billDescription.trim() || Number(billAmount) <= 0) {
      setErrorMessage('Enter an item description and valid amount.');
      return;
    }
    try {
      await hmsService.createBill({
        patientName: billPatientName,
        patientEmail: 'patient@medicore.test',
        description: billDescription.trim(),
        category: 'Consultation',
        amount: Number(billAmount),
        dueDate: '2026-12-28',
      });
      setBillDescription('');
      await loadHmsData();
      setStatusMessage('Patient invoice created.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  const handlePayInvoice = async (id: string) => {
    setErrorMessage(null);
    try {
      await hmsService.payBill(id, 'Card');
      await loadHmsData();
      setStatusMessage('Invoice payment processed and receipt generated.');
    } catch (error) {
      setErrorMessage(extractApiErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#0F766E]">
            Authenticated Portal · {ROLE_DISPLAY_NAMES[user.role]} · {user.department}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Database target:{' '}
            <span className="font-mono text-xs text-[#1E293B]">
              {hmsData?.database.uri || 'mongodb://localhost:27017'}/
              {hmsData?.database.dbName || 'medicore_hms'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F766E] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <span>Main Website</span>
          </Link>

          <button
            type="button"
            onClick={() => void handleVerifySession()}
            disabled={verifying}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw
              className={`h-4 w-4 ${verifying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{verifying ? 'Verifying...' : 'Verify Session'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Logging Out...' : 'Log Out'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-[#0F766E]"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Workspace Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Hospital management modules"
        className="mt-6 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
      >
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-[#1E293B] shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loadingHms && !hmsData ? (
        <div className="mt-8">
          <Loader label="Loading hospital collections..." />
        </div>
      ) : hmsData ? (
        <div className="mt-8 space-y-8">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Doctors</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
                {hmsData.analytics.doctorsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Patients</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
                {hmsData.analytics.patientsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Appointments</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
                {hmsData.analytics.appointmentsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Prescriptions</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
                {hmsData.analytics.prescriptionsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Lab Requests</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
                {hmsData.analytics.labTestsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs text-[#64748B]">Collected Revenue</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0F766E] tabular-nums">
                ${hmsData.analytics.totalRevenue}
              </p>
            </div>
          </div>

          {/* TAB 1: Overview & Audit */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Verified Account Profile
                </h2>
                <dl className="mt-4 divide-y divide-[#E2E8F0] text-sm">
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">Full Name</dt>
                    <dd className="font-medium text-[#1E293B]">{user.fullName}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">Email Address</dt>
                    <dd className="font-medium text-[#1E293B]">{user.email}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">Assigned Role</dt>
                    <dd className="font-medium text-[#0F766E]">{ROLE_DISPLAY_NAMES[user.role]}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">Department</dt>
                    <dd className="font-medium text-[#1E293B]">{user.department}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">Account ID</dt>
                    <dd className="font-mono text-xs text-[#1E293B] tabular-nums">{user.id}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-[#64748B]">MongoDB Endpoint</dt>
                    <dd className="font-mono text-xs text-[#1E293B]">{hmsData.database.uri}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Hospital Security &amp; Activity Audit Log
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                        <th className="py-2.5 pr-4">Action</th>
                        <th className="py-2.5 pr-4">Actor</th>
                        <th className="py-2.5">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {hmsData.auditLogs.slice(0, 8).map((log) => (
                        <tr key={log.id}>
                          <td className="py-3 pr-4 font-mono text-xs font-medium text-[#0F766E] whitespace-nowrap">
                            {log.action}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#1E293B] whitespace-nowrap">
                            {log.actorName} ({log.actorRole})
                          </td>
                          <td className="py-3 text-xs text-[#64748B]">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Appointments & EMR */}
          {activeTab === 'appointments' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Book Outpatient Appointment
                  </h2>
                  <form onSubmit={(e) => void handleBookAppointment(e)} className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="apt-patient" className="block text-xs font-medium text-[#1E293B]">
                        Patient Name
                      </label>
                      <input
                        id="apt-patient"
                        type="text"
                        value={aptPatientName}
                        onChange={(e) => setAptPatientName(e.target.value)}
                        placeholder={user.fullName}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="apt-doctor" className="block text-xs font-medium text-[#1E293B]">
                          Doctor
                        </label>
                        <select
                          id="apt-doctor"
                          value={aptDoctorName}
                          onChange={(e) => setAptDoctorName(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                        >
                          {hmsData.doctors.map((d) => (
                            <option key={d.id} value={d.fullName}>
                              {d.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="apt-dept" className="block text-xs font-medium text-[#1E293B]">
                          Department
                        </label>
                        <select
                          id="apt-dept"
                          value={aptDepartment}
                          onChange={(e) => setAptDepartment(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                        >
                          {hmsData.departments.map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="apt-date" className="block text-xs font-medium text-[#1E293B]">
                          Date
                        </label>
                        <input
                          id="apt-date"
                          type="date"
                          value={aptDate}
                          onChange={(e) => setAptDate(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="apt-time" className="block text-xs font-medium text-[#1E293B]">
                          Time Slot
                        </label>
                        <input
                          id="apt-time"
                          type="text"
                          value={aptTimeSlot}
                          onChange={(e) => setAptTimeSlot(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="apt-reason" className="block text-xs font-medium text-[#1E293B]">
                        Reason for Consultation
                      </label>
                      <input
                        id="apt-reason"
                        type="text"
                        value={aptReason}
                        onChange={(e) => setAptReason(e.target.value)}
                        placeholder="e.g. Cardiac evaluation and ECG review"
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Book Appointment</span>
                    </button>
                  </form>
                </section>

                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Active Appointments Queue
                  </h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                          <th className="py-2.5 pr-3">Code</th>
                          <th className="py-2.5 pr-3">Patient &amp; Doctor</th>
                          <th className="py-2.5 pr-3">Schedule</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {hmsData.appointments.map((apt) => (
                          <tr key={apt.id}>
                            <td className="py-3 pr-3 font-mono text-xs font-medium text-[#1E293B] whitespace-nowrap">
                              {apt.appointmentCode}
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-[#1E293B]">{apt.patientName}</p>
                              <p className="text-xs text-[#64748B]">
                                {apt.doctorName} · {apt.reason}
                              </p>
                            </td>
                            <td className="py-3 pr-3 text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                              {apt.appointmentDate} · {apt.timeSlot}
                            </td>
                            <td className="py-3 pr-3 text-xs font-medium text-[#0F766E] whitespace-nowrap">
                              {apt.status}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {apt.status === 'Scheduled' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleAppointmentStatus(apt.id, 'Accepted')
                                    }
                                    className="rounded border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#0F766E] hover:bg-slate-50"
                                  >
                                    Accept
                                  </button>
                                )}
                                {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleAppointmentStatus(apt.id, 'Completed')
                                    }
                                    className="rounded border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#1E293B] hover:bg-slate-50"
                                  >
                                    Complete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Electronic Medical Records */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Add Electronic Medical Record (EMR)
                  </h2>
                  <form onSubmit={(e) => void handleAddMedicalRecord(e)} className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="emr-patient" className="block text-xs font-medium text-[#1E293B]">
                        Patient
                      </label>
                      <select
                        id="emr-patient"
                        value={emrPatientName}
                        onChange={(e) => setEmrPatientName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                      >
                        {hmsData.patients.map((p) => (
                          <option key={p.id} value={p.fullName}>
                            {p.fullName} ({p.patientCode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="emr-diag" className="block text-xs font-medium text-[#1E293B]">
                          Diagnosis
                        </label>
                        <input
                          id="emr-diag"
                          type="text"
                          value={emrDiagnosis}
                          onChange={(e) => setEmrDiagnosis(e.target.value)}
                          placeholder="e.g. Sinus Tachycardia"
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="emr-bp" className="block text-xs font-medium text-[#1E293B]">
                          Blood Pressure
                        </label>
                        <input
                          id="emr-bp"
                          type="text"
                          value={emrBp}
                          onChange={(e) => setEmrBp(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="emr-notes" className="block text-xs font-medium text-[#1E293B]">
                        Clinical Consultation Notes
                      </label>
                      <textarea
                        id="emr-notes"
                        rows={3}
                        value={emrNotes}
                        onChange={(e) => setEmrNotes(e.target.value)}
                        placeholder="Enter vitals interpretation and treatment plan..."
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Save Medical Record</span>
                    </button>
                  </form>
                </section>

                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Longitudinal Electronic Medical Records
                  </h2>
                  <div className="mt-4 divide-y divide-[#E2E8F0]">
                    {hmsData.medicalRecords.map((rec) => (
                      <article key={rec.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span className="font-mono font-medium text-[#0F766E]">
                            {rec.recordCode} · {rec.visitDate}
                          </span>
                          <span>{rec.doctorName}</span>
                        </div>
                        <h3 className="mt-1 font-semibold text-[#1E293B]">
                          {rec.patientName} — {rec.diagnosis}
                        </h3>
                        <p className="mt-1 text-sm text-[#64748B]">{rec.clinicalNotes}</p>
                        <p className="mt-1.5 font-mono text-xs text-[#64748B] tabular-nums">
                          BP: {rec.vitals.bloodPressure} · HR: {rec.vitals.heartRateBpm} bpm · SpO2:{' '}
                          {rec.vitals.spo2Percent}%
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* TAB 3: Prescriptions & Pharmacy */}
          {activeTab === 'pharmacy' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Issue Digital Prescription
                  </h2>
                  <form onSubmit={(e) => void handleIssuePrescription(e)} className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="rx-patient" className="block text-xs font-medium text-[#1E293B]">
                        Patient
                      </label>
                      <select
                        id="rx-patient"
                        value={rxPatientName}
                        onChange={(e) => setRxPatientName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                      >
                        {hmsData.patients.map((p) => (
                          <option key={p.id} value={p.fullName}>
                            {p.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="rx-diag" className="block text-xs font-medium text-[#1E293B]">
                        Diagnosis
                      </label>
                      <input
                        id="rx-diag"
                        type="text"
                        value={rxDiagnosis}
                        onChange={(e) => setRxDiagnosis(e.target.value)}
                        placeholder="e.g. Essential Hypertension"
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="rx-med" className="block text-xs font-medium text-[#1E293B]">
                        Medication
                      </label>
                      <select
                        id="rx-med"
                        value={rxMedicine}
                        onChange={(e) => setRxMedicine(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                      >
                        {hmsData.medicines.map((m) => (
                          <option key={m.id} value={m.name}>
                            {m.name} (Stock: {m.stockQuantity})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="rx-dosage" className="block text-xs font-medium text-[#1E293B]">
                          Dosage
                        </label>
                        <input
                          id="rx-dosage"
                          type="text"
                          value={rxDosage}
                          onChange={(e) => setRxDosage(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="rx-freq" className="block text-xs font-medium text-[#1E293B]">
                          Frequency
                        </label>
                        <input
                          id="rx-freq"
                          type="text"
                          value={rxFrequency}
                          onChange={(e) => setRxFrequency(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Create Prescription</span>
                    </button>
                  </form>
                </section>

                <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                  <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                    Prescriptions &amp; Dispensing Queue
                  </h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                          <th className="py-2.5 pr-3">Code</th>
                          <th className="py-2.5 pr-3">Patient &amp; Medication</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">Pharmacy Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {hmsData.prescriptions.map((rx) => (
                          <tr key={rx.id}>
                            <td className="py-3 pr-3 font-mono text-xs font-medium text-[#1E293B]">
                              {rx.prescriptionCode}
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-[#1E293B]">{rx.patientName}</p>
                              <p className="text-xs text-[#64748B]">
                                {rx.medications.map((m) => `${m.medicineName} (${m.dosage})`).join(', ')}
                              </p>
                            </td>
                            <td className="py-3 pr-3 text-xs font-medium text-[#0F766E]">
                              {rx.dispenseStatus}
                            </td>
                            <td className="py-3 text-right">
                              {rx.dispenseStatus === 'Pending Pharmacy' ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDispensePrescription(rx.id)}
                                  className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#115E59]"
                                >
                                  Dispense Now
                                </button>
                              ) : (
                                <span className="text-xs text-[#64748B]">
                                  Dispensed by {rx.dispensedBy}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* Medicine Inventory Table */}
              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Central Pharmacy Medicine Inventory &amp; Batch Expiry
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                        <th className="py-2.5 pr-4">SKU</th>
                        <th className="py-2.5 pr-4">Medicine</th>
                        <th className="py-2.5 pr-4">Batch &amp; Expiry</th>
                        <th className="py-2.5 pr-4 text-right">Stock Level</th>
                        <th className="py-2.5 text-right">Adjust Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {hmsData.medicines.map((med) => (
                        <tr key={med.id}>
                          <td className="py-3 pr-4 font-mono text-xs font-medium text-[#1E293B]">
                            {med.sku}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-medium text-[#1E293B]">{med.name}</p>
                            <p className="text-xs text-[#64748B]">
                              {med.category} · {med.manufacturer}
                            </p>
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-[#64748B] tabular-nums">
                            {med.batchNumber} · Exp {med.expiryDate}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono text-xs font-semibold tabular-nums">
                            <span
                              className={
                                med.stockQuantity <= med.reorderLevel
                                  ? 'text-amber-700'
                                  : 'text-[#0F766E]'
                              }
                            >
                              {med.stockQuantity} units
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleAdjustStock(med.id, 50)}
                                className="rounded border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#0F766E] hover:bg-slate-50"
                              >
                                +50 Restock
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleAdjustStock(med.id, -10)}
                                className="rounded border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#1E293B] hover:bg-slate-50"
                              >
                                -10 Dispense
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: Laboratory Diagnostics */}
          {activeTab === 'laboratory' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Request Diagnostic Lab Test
                </h2>
                <form onSubmit={(e) => void handleOrderLabTest(e)} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="lab-patient" className="block text-xs font-medium text-[#1E293B]">
                      Patient
                    </label>
                    <select
                      id="lab-patient"
                      value={labPatientName}
                      onChange={(e) => setLabPatientName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                    >
                      {hmsData.patients.map((p) => (
                        <option key={p.id} value={p.fullName}>
                          {p.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lab-name" className="block text-xs font-medium text-[#1E293B]">
                      Diagnostic Panel / Assay
                    </label>
                    <input
                      id="lab-name"
                      type="text"
                      value={labTestName}
                      onChange={(e) => setLabTestName(e.target.value)}
                      placeholder="e.g. Complete Blood Count (CBC) with Differential"
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="lab-cat" className="block text-xs font-medium text-[#1E293B]">
                        Category
                      </label>
                      <select
                        id="lab-cat"
                        value={labCategory}
                        onChange={(e) => setLabCategory(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                      >
                        <option value="Biochemistry">Biochemistry</option>
                        <option value="Hematology">Hematology</option>
                        <option value="Cardiology Diagnostics">Cardiology Diagnostics</option>
                        <option value="Microbiology">Microbiology</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="lab-prio" className="block text-xs font-medium text-[#1E293B]">
                        Priority
                      </label>
                      <select
                        id="lab-prio"
                        value={labPriority}
                        onChange={(e) => setLabPriority(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                      >
                        <option value="Routine">Routine</option>
                        <option value="Urgent">Urgent</option>
                        <option value="STAT">STAT</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Order Lab Test</span>
                  </button>
                </form>
              </section>

              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Laboratory Worklist &amp; Results
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                        <th className="py-2.5 pr-3">Code</th>
                        <th className="py-2.5 pr-3">Patient &amp; Test</th>
                        <th className="py-2.5 pr-3">Status &amp; Result</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {hmsData.labTests.map((test) => (
                        <tr key={test.id}>
                          <td className="py-3 pr-3 font-mono text-xs font-medium text-[#1E293B]">
                            {test.testCode}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-[#1E293B]">{test.patientName}</p>
                            <p className="text-xs text-[#64748B]">
                              {test.testName} · {test.priority}
                            </p>
                          </td>
                          <td className="py-3 pr-3">
                            <p className="text-xs font-semibold text-[#0F766E]">{test.status}</p>
                            <p className="text-xs text-[#64748B]">{test.resultSummary}</p>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {test.status !== 'Completed' ? (
                              <button
                                type="button"
                                onClick={() => void handleCompleteLabTest(test.id)}
                                className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#115E59]"
                              >
                                Publish Result
                              </button>
                            ) : (
                              <span className="text-xs text-[#64748B]">Verified</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: Billing & Directory */}
          {activeTab === 'billing' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Create Itemized Patient Invoice
                </h2>
                <form onSubmit={(e) => void handleCreateInvoice(e)} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="bill-patient" className="block text-xs font-medium text-[#1E293B]">
                      Patient
                    </label>
                    <select
                      id="bill-patient"
                      value={billPatientName}
                      onChange={(e) => setBillPatientName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                    >
                      {hmsData.patients.map((p) => (
                        <option key={p.id} value={p.fullName}>
                          {p.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bill-desc" className="block text-xs font-medium text-[#1E293B]">
                      Service Description
                    </label>
                    <input
                      id="bill-desc"
                      type="text"
                      value={billDescription}
                      onChange={(e) => setBillDescription(e.target.value)}
                      placeholder="e.g. Outpatient Specialist Consultation & ECG"
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="bill-amt" className="block text-xs font-medium text-[#1E293B]">
                      Amount (USD)
                    </label>
                    <input
                      id="bill-amt"
                      type="number"
                      min="1"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Issue Invoice</span>
                  </button>
                </form>
              </section>

              <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold text-[#1E293B]">
                  Patient Invoices &amp; Payments
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                        <th className="py-2.5 pr-3">Invoice</th>
                        <th className="py-2.5 pr-3">Patient &amp; Items</th>
                        <th className="py-2.5 pr-3 text-right">Amount</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {hmsData.bills.map((bill) => (
                        <tr key={bill.id}>
                          <td className="py-3 pr-3 font-mono text-xs font-medium text-[#1E293B]">
                            {bill.invoiceNumber}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-[#1E293B]">{bill.patientName}</p>
                            <p className="text-xs text-[#64748B]">
                              {bill.items.map((i) => i.description).join(', ')}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-right font-mono text-xs font-semibold text-[#1E293B] tabular-nums">
                            ${bill.totalAmount}
                          </td>
                          <td className="py-3 pr-3 text-xs font-medium text-[#0F766E]">
                            {bill.paymentStatus}
                          </td>
                          <td className="py-3 text-right">
                            {bill.paymentStatus !== 'Paid' ? (
                              <button
                                type="button"
                                onClick={() => void handlePayInvoice(bill.id)}
                                className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#115E59]"
                              >
                                Record Payment
                              </button>
                            ) : (
                              <span className="text-xs text-[#64748B]">Paid</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
