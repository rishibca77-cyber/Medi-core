import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  AppointmentModel,
  AuditLogModel,
  BillModel,
  DepartmentModel,
  DoctorModel,
  InventoryModel,
  LabTestModel,
  MedicalRecordModel,
  MedicineModel,
  PatientModel,
  PaymentModel,
  PrescriptionModel,
  StaffModel,
} from '../models/index';

export interface DepartmentRecord {
  id: string;
  code: string;
  name: string;
  category: 'Clinical Care' | 'Diagnostics' | 'Support Services';
  headDoctorName: string;
  floorLocation: string;
  operatingHours: string;
  summary: string;
  activeBeds: number;
}

export interface DoctorRecord {
  id: string;
  fullName: string;
  email: string;
  specialization: string;
  department: string;
  licenseNumber: string;
  experienceYears: number;
  consultationFee: number;
  availableDays: string[];
  availabilityStatus: 'Available' | 'In Consultation' | 'On Leave';
}

export interface PatientRecord {
  id: string;
  patientCode: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  assignedDoctorName: string;
  status: 'Outpatient' | 'Inpatient' | 'Discharged';
}

export interface StaffRecord {
  id: string;
  staffCode: string;
  fullName: string;
  email: string;
  roleTitle:
    | 'Pharmacist'
    | 'Laboratory Technician'
    | 'Head Nurse'
    | 'Reception Coordinator'
    | 'Billing Specialist';
  department: string;
  shift: 'Morning (07:00 - 15:00)' | 'Evening (15:00 - 23:00)' | 'Night (23:00 - 07:00)';
  phone: string;
  status: 'Active' | 'Off Duty';
}

export interface AppointmentRecord {
  id: string;
  appointmentCode: string;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  reason: string;
  status: 'Scheduled' | 'Accepted' | 'Completed' | 'Rejected' | 'Cancelled';
  consultationNotes: string;
}

export interface MedicalRecordEntry {
  id: string;
  recordCode: string;
  patientName: string;
  doctorName: string;
  department: string;
  diagnosis: string;
  symptoms: string[];
  vitals: {
    bloodPressure: string;
    heartRateBpm: number;
    temperatureC: number;
    spo2Percent: number;
  };
  clinicalNotes: string;
  followUpDate?: string;
  visitDate: string;
}

export interface PrescriptionRecord {
  id: string;
  prescriptionCode: string;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  medications: Array<{
    medicineName: string;
    dosage: string;
    frequency: string;
    durationDays: number;
    quantity: number;
  }>;
  instructions: string;
  dispenseStatus: 'Pending Pharmacy' | 'Dispensed';
  dispensedBy?: string;
  dispensedAt?: string;
  issuedDate: string;
}

export interface MedicineRecord {
  id: string;
  sku: string;
  name: string;
  genericName: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  batchNumber: string;
  expiryDate: string;
  manufacturer: string;
}

export interface InventoryLogRecord {
  id: string;
  transactionCode: string;
  medicineName: string;
  sku: string;
  movementType: 'Stock In' | 'Dispensed' | 'Adjustment';
  quantityChanged: number;
  resultingStock: number;
  batchNumber: string;
  performedBy: string;
  notes: string;
  timestamp: string;
}

export interface LabTestRecord {
  id: string;
  testCode: string;
  patientName: string;
  requestedByDoctor: string;
  testName: string;
  category:
    | 'Hematology'
    | 'Biochemistry'
    | 'Microbiology'
    | 'Cardiology Diagnostics'
    | 'Radiology';
  priority: 'Routine' | 'Urgent' | 'STAT';
  status: 'Requested' | 'Sample Collected' | 'Processing' | 'Completed';
  resultSummary: string;
  referenceRange: string;
  technicianName: string;
  requestedDate: string;
  completedDate?: string;
}

export interface BillRecord {
  id: string;
  invoiceNumber: string;
  patientName: string;
  patientEmail: string;
  items: Array<{
    description: string;
    category: 'Consultation' | 'Laboratory' | 'Pharmacy' | 'Procedure';
    amount: number;
  }>;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: 'Pending' | 'Paid' | 'Partially Paid';
  paymentMethod?: 'Card' | 'Insurance' | 'Bank Transfer' | 'Cash';
  issuedDate: string;
  dueDate: string;
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  invoiceNumber: string;
  patientName: string;
  amount: number;
  method: 'Card' | 'Insurance' | 'Bank Transfer' | 'Cash';
  processedBy: string;
  paidAt: string;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  module: string;
  actorName: string;
  actorRole: string;
  targetId: string;
  details: string;
  timestamp: string;
}

function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

// Initial fictional clinical records for immediate development & Antigravity testing
const memoryState = {
  departments: [
    {
      id: 'dept_card_01',
      code: 'CARD-01',
      name: 'Cardiology & Vascular Care',
      category: 'Clinical Care' as const,
      headDoctorName: 'Dr. Elena Vance',
      floorLocation: 'Main Wing · Floor 3',
      operatingHours: '24/7 Clinical Coverage',
      summary:
        'Outpatient consultations, cardiac diagnostics coordination, longitudinal EMR charting, and post-procedure follow-up plans.',
      activeBeds: 32,
    },
    {
      id: 'dept_gmed_02',
      code: 'GMED-02',
      name: 'Internal & General Medicine',
      category: 'Clinical Care' as const,
      headDoctorName: 'Dr. Marcus Thorne',
      floorLocation: 'North Wing · Floor 2',
      operatingHours: 'Mon–Sat · 07:00 – 20:00',
      summary:
        'Primary physician appointments, preventive screening visits, chronic disease tracking, and coordinated specialist referrals.',
      activeBeds: 48,
    },
    {
      id: 'dept_peds_03',
      code: 'PEDS-03',
      name: 'Pediatrics & Family Health',
      category: 'Clinical Care' as const,
      headDoctorName: 'Dr. Priya Nair',
      floorLocation: 'East Wing · Floor 1',
      operatingHours: 'Daily · 08:00 – 20:00',
      summary:
        'Pediatric checkups, immunization histories, family medical records, and dedicated outpatient scheduling.',
      activeBeds: 24,
    },
    {
      id: 'dept_lab_04',
      code: 'LAB-04',
      name: 'Clinical Pathology & Diagnostics',
      category: 'Diagnostics' as const,
      headDoctorName: 'Dr. Julian Brooks',
      floorLocation: 'Diagnostics Pavilion · Level B1',
      operatingHours: '24/7 Specimen Processing',
      summary:
        'End-to-end lab test requisitions from physicians, specimen status updates, verified result uploads, and patient report access.',
      activeBeds: 0,
    },
    {
      id: 'dept_phar_05',
      code: 'PHAR-05',
      name: 'Central Hospital Pharmacy',
      category: 'Support Services' as const,
      headDoctorName: 'Claire Bennett, PharmD',
      floorLocation: 'Atrium Level · Floor 1',
      operatingHours: '24/7 Dispensing',
      summary:
        'Electronic prescription fulfillment, batch expiry tracking, stock level alerts, and auditable dispensing logs.',
      activeBeds: 0,
    },
  ] as DepartmentRecord[],

  doctors: [
    {
      id: 'doc_101',
      fullName: 'Dr. Elena Vance',
      email: 'elena.vance@medicore.test',
      specialization: 'Interventional Cardiology',
      department: 'Cardiology & Vascular Care',
      licenseNumber: 'MC-CARD-44910',
      experienceYears: 14,
      consultationFee: 180,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      availabilityStatus: 'Available' as const,
    },
    {
      id: 'doc_102',
      fullName: 'Dr. Marcus Thorne',
      email: 'marcus.thorne@medicore.test',
      specialization: 'Internal Medicine',
      department: 'Internal & General Medicine',
      licenseNumber: 'MC-GMED-38219',
      experienceYears: 11,
      consultationFee: 140,
      availableDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      availabilityStatus: 'Available' as const,
    },
    {
      id: 'doc_103',
      fullName: 'Dr. Priya Nair',
      email: 'priya.nair@medicore.test',
      specialization: 'Pediatric Immunology',
      department: 'Pediatrics & Family Health',
      licenseNumber: 'MC-PEDS-51204',
      experienceYears: 9,
      consultationFee: 150,
      availableDays: ['Mon', 'Wed', 'Thu', 'Fri'],
      availabilityStatus: 'In Consultation' as const,
    },
  ] as DoctorRecord[],

  patients: [
    {
      id: 'pat_201',
      patientCode: 'PT-2026-0104',
      fullName: 'Arthur Pendelton',
      email: 'arthur.pendelton@patient.test',
      phone: '+1 (555) 234-8910',
      age: 58,
      gender: 'Male' as const,
      bloodGroup: 'O+',
      allergies: ['Penicillin'],
      chronicConditions: ['Essential Hypertension'],
      assignedDoctorName: 'Dr. Elena Vance',
      status: 'Outpatient' as const,
    },
    {
      id: 'pat_202',
      patientCode: 'PT-2026-0109',
      fullName: 'Maya Lin',
      email: 'maya.lin@patient.test',
      phone: '+1 (555) 876-5401',
      age: 34,
      gender: 'Female' as const,
      bloodGroup: 'A+',
      allergies: [],
      chronicConditions: ['Seasonal Asthma'],
      assignedDoctorName: 'Dr. Marcus Thorne',
      status: 'Outpatient' as const,
    },
    {
      id: 'pat_203',
      patientCode: 'PT-2026-0115',
      fullName: 'Samuel Okafor',
      email: 'samuel.okafor@patient.test',
      phone: '+1 (555) 390-1122',
      age: 46,
      gender: 'Male' as const,
      bloodGroup: 'B+',
      allergies: ['Sulfa Drugs'],
      chronicConditions: ['Type 2 Diabetes'],
      assignedDoctorName: 'Dr. Elena Vance',
      status: 'Inpatient' as const,
    },
  ] as PatientRecord[],

  staff: [
    {
      id: 'stf_301',
      staffCode: 'STF-401',
      fullName: 'Claire Bennett',
      email: 'claire.bennett@medicore.test',
      roleTitle: 'Pharmacist' as const,
      department: 'Central Hospital Pharmacy',
      shift: 'Morning (07:00 - 15:00)' as const,
      phone: '+1 (555) 401-2201',
      status: 'Active' as const,
    },
    {
      id: 'stf_302',
      staffCode: 'STF-408',
      fullName: 'Devon Brooks',
      email: 'devon.brooks@medicore.test',
      roleTitle: 'Laboratory Technician' as const,
      department: 'Clinical Pathology & Diagnostics',
      shift: 'Morning (07:00 - 15:00)' as const,
      phone: '+1 (555) 401-2208',
      status: 'Active' as const,
    },
    {
      id: 'stf_303',
      staffCode: 'STF-415',
      fullName: 'Hannah Abbott',
      email: 'hannah.abbott@medicore.test',
      roleTitle: 'Head Nurse' as const,
      department: 'Cardiology & Vascular Care',
      shift: 'Evening (15:00 - 23:00)' as const,
      phone: '+1 (555) 401-2215',
      status: 'Active' as const,
    },
  ] as StaffRecord[],

  appointments: [
    {
      id: 'apt_401',
      appointmentCode: 'APT-8801',
      patientName: 'Arthur Pendelton',
      patientEmail: 'arthur.pendelton@patient.test',
      doctorName: 'Dr. Elena Vance',
      department: 'Cardiology & Vascular Care',
      appointmentDate: '2026-12-06',
      timeSlot: '09:30 AM',
      reason: 'Quarterly blood pressure and ECG follow-up review',
      status: 'Scheduled' as const,
      consultationNotes: 'Patient requested morning slot after fasting lipid panel.',
    },
    {
      id: 'apt_402',
      appointmentCode: 'APT-8802',
      patientName: 'Maya Lin',
      patientEmail: 'maya.lin@patient.test',
      doctorName: 'Dr. Marcus Thorne',
      department: 'Internal & General Medicine',
      appointmentDate: '2026-12-06',
      timeSlot: '11:00 AM',
      reason: 'Annual preventive checkup and respiratory evaluation',
      status: 'Accepted' as const,
      consultationNotes: 'Spirometry room reserved.',
    },
    {
      id: 'apt_403',
      appointmentCode: 'APT-8803',
      patientName: 'Samuel Okafor',
      patientEmail: 'samuel.okafor@patient.test',
      doctorName: 'Dr. Elena Vance',
      department: 'Cardiology & Vascular Care',
      appointmentDate: '2026-12-05',
      timeSlot: '02:00 PM',
      reason: 'Inpatient glycemic & cardiovascular monitoring',
      status: 'Completed' as const,
      consultationNotes: 'BP stabilized at 124/78 mmHg; continuing current regimen.',
    },
  ] as AppointmentRecord[],

  medicalRecords: [
    {
      id: 'emr_501',
      recordCode: 'EMR-2026-901',
      patientName: 'Arthur Pendelton',
      doctorName: 'Dr. Elena Vance',
      department: 'Cardiology & Vascular Care',
      diagnosis: 'Stage 1 Essential Hypertension (Controlled)',
      symptoms: ['Mild morning headache', 'Occasional fatigue'],
      vitals: {
        bloodPressure: '128/82 mmHg',
        heartRateBpm: 71,
        temperatureC: 36.7,
        spo2Percent: 98,
      },
      clinicalNotes:
        'Sinus rhythm normal on 12-lead ECG. Continue Amlodipine 5mg daily and low-sodium diet.',
      followUpDate: '2027-03-06',
      visitDate: '2026-12-01',
    },
    {
      id: 'emr_502',
      recordCode: 'EMR-2026-902',
      patientName: 'Samuel Okafor',
      doctorName: 'Dr. Elena Vance',
      department: 'Cardiology & Vascular Care',
      diagnosis: 'Type 2 Diabetes Mellitus with Cardiovascular Risk Monitoring',
      symptoms: ['Polydipsia', 'Mild exertional dyspnea'],
      vitals: {
        bloodPressure: '124/78 mmHg',
        heartRateBpm: 76,
        temperatureC: 36.9,
        spo2Percent: 97,
      },
      clinicalNotes:
        'HbA1c ordered via clinical pathology. Adjusted Metformin dosing and scheduled nutritional counseling.',
      followUpDate: '2026-12-20',
      visitDate: '2026-12-03',
    },
  ] as MedicalRecordEntry[],

  prescriptions: [
    {
      id: 'rx_601',
      prescriptionCode: 'RX-2026-301',
      patientName: 'Arthur Pendelton',
      doctorName: 'Dr. Elena Vance',
      diagnosis: 'Stage 1 Essential Hypertension',
      medications: [
        {
          medicineName: 'Amlodipine Besylate 5mg',
          dosage: '5 mg',
          frequency: 'Once daily in the morning',
          durationDays: 30,
          quantity: 30,
        },
      ],
      instructions: 'Monitor blood pressure twice weekly and avoid grapefruit juice.',
      dispenseStatus: 'Pending Pharmacy' as const,
      issuedDate: '2026-12-04',
    },
    {
      id: 'rx_602',
      prescriptionCode: 'RX-2026-302',
      patientName: 'Samuel Okafor',
      doctorName: 'Dr. Elena Vance',
      diagnosis: 'Type 2 Diabetes Mellitus',
      medications: [
        {
          medicineName: 'Metformin Hydrochloride 500mg',
          dosage: '500 mg',
          frequency: 'Twice daily with meals',
          durationDays: 30,
          quantity: 60,
        },
      ],
      instructions: 'Take with breakfast and dinner to minimize GI discomfort.',
      dispenseStatus: 'Dispensed' as const,
      dispensedBy: 'Claire Bennett',
      dispensedAt: '2026-12-03',
      issuedDate: '2026-12-03',
    },
  ] as PrescriptionRecord[],

  medicines: [
    {
      id: 'med_701',
      sku: 'MED-AML-005',
      name: 'Amlodipine Besylate 5mg',
      genericName: 'Amlodipine',
      category: 'Cardiovascular',
      unitPrice: 0.85,
      stockQuantity: 420,
      reorderLevel: 100,
      batchNumber: 'BCH-2609A',
      expiryDate: '2028-04-30',
      manufacturer: 'Helios Pharma Labs',
    },
    {
      id: 'med_702',
      sku: 'MED-MET-500',
      name: 'Metformin Hydrochloride 500mg',
      genericName: 'Metformin',
      category: 'Endocrinology',
      unitPrice: 0.45,
      stockQuantity: 680,
      reorderLevel: 150,
      batchNumber: 'BCH-2610M',
      expiryDate: '2027-11-15',
      manufacturer: 'Aegis Therapeutics',
    },
    {
      id: 'med_703',
      sku: 'MED-AZI-250',
      name: 'Azithromycin Dihydrate 250mg',
      genericName: 'Azithromycin',
      category: 'Antibiotics',
      unitPrice: 2.4,
      stockQuantity: 35,
      reorderLevel: 60,
      batchNumber: 'BCH-2604Z',
      expiryDate: '2027-02-28',
      manufacturer: 'Veritas Biopharma',
    },
  ] as MedicineRecord[],

  inventoryLogs: [
    {
      id: 'inv_801',
      transactionCode: 'INV-9001',
      medicineName: 'Metformin Hydrochloride 500mg',
      sku: 'MED-MET-500',
      movementType: 'Dispensed' as const,
      quantityChanged: -60,
      resultingStock: 680,
      batchNumber: 'BCH-2610M',
      performedBy: 'Claire Bennett',
      notes: 'Dispensed against prescription RX-2026-302',
      timestamp: '2026-12-03T14:20:00.000Z',
    },
    {
      id: 'inv_802',
      transactionCode: 'INV-9002',
      medicineName: 'Amlodipine Besylate 5mg',
      sku: 'MED-AML-005',
      movementType: 'Stock In' as const,
      quantityChanged: 200,
      resultingStock: 420,
      batchNumber: 'BCH-2609A',
      performedBy: 'Claire Bennett',
      notes: 'Monthly central pharmacy replenishment',
      timestamp: '2026-12-02T09:15:00.000Z',
    },
  ] as InventoryLogRecord[],

  labTests: [
    {
      id: 'lab_901',
      testCode: 'LAB-2026-71',
      patientName: 'Arthur Pendelton',
      requestedByDoctor: 'Dr. Elena Vance',
      testName: 'Comprehensive Lipid Panel & Troponin-I',
      category: 'Cardiology Diagnostics' as const,
      priority: 'Routine' as const,
      status: 'Processing' as const,
      resultSummary: 'Serum separated; analyzer run in progress',
      referenceRange: 'LDL < 100 mg/dL · Troponin-I < 0.04 ng/mL',
      technicianName: 'Devon Brooks',
      requestedDate: '2026-12-04',
    },
    {
      id: 'lab_902',
      testCode: 'LAB-2026-72',
      patientName: 'Samuel Okafor',
      requestedByDoctor: 'Dr. Elena Vance',
      testName: 'Glycated Hemoglobin (HbA1c) & Fasting Glucose',
      category: 'Biochemistry' as const,
      priority: 'Urgent' as const,
      status: 'Completed' as const,
      resultSummary: 'HbA1c: 6.8% · Fasting Glucose: 118 mg/dL',
      referenceRange: 'HbA1c 4.0% - 5.6% · Glucose 70 - 99 mg/dL',
      technicianName: 'Devon Brooks',
      requestedDate: '2026-12-03',
      completedDate: '2026-12-03',
    },
  ] as LabTestRecord[],

  bills: [
    {
      id: 'bil_1001',
      invoiceNumber: 'INV-2026-501',
      patientName: 'Arthur Pendelton',
      patientEmail: 'arthur.pendelton@patient.test',
      items: [
        {
          description: 'Cardiology Specialist Consultation (Dr. Elena Vance)',
          category: 'Consultation' as const,
          amount: 180,
        },
        {
          description: 'Comprehensive Lipid Panel & Troponin-I',
          category: 'Laboratory' as const,
          amount: 95,
        },
      ],
      totalAmount: 275,
      paidAmount: 0,
      paymentStatus: 'Pending' as const,
      issuedDate: '2026-12-04',
      dueDate: '2026-12-18',
    },
    {
      id: 'bil_1002',
      invoiceNumber: 'INV-2026-502',
      patientName: 'Samuel Okafor',
      patientEmail: 'samuel.okafor@patient.test',
      items: [
        {
          description: 'Inpatient Cardiovascular Evaluation',
          category: 'Consultation' as const,
          amount: 180,
        },
        {
          description: 'HbA1c & Fasting Glucose Assay',
          category: 'Laboratory' as const,
          amount: 65,
        },
        {
          description: 'Metformin Hydrochloride 500mg (60 tablets)',
          category: 'Pharmacy' as const,
          amount: 27,
        },
      ],
      totalAmount: 272,
      paidAmount: 272,
      paymentStatus: 'Paid' as const,
      paymentMethod: 'Insurance' as const,
      issuedDate: '2026-12-03',
      dueDate: '2026-12-17',
    },
  ] as BillRecord[],

  payments: [
    {
      id: 'pay_1101',
      receiptNumber: 'RCP-2026-81',
      invoiceNumber: 'INV-2026-502',
      patientName: 'Samuel Okafor',
      amount: 272,
      method: 'Insurance' as const,
      processedBy: 'Hospital Billing Desk',
      paidAt: '2026-12-03T16:10:00.000Z',
    },
  ] as PaymentRecord[],

  auditLogs: [
    {
      id: 'aud_1201',
      action: 'SYSTEM_BOOTSTRAPPED',
      module: 'Core Platform',
      actorName: 'MediCore System',
      actorRole: 'system',
      targetId: 'medicore_hms',
      details: 'Initialized 14 Mongoose schemas and clinical baseline collections.',
      timestamp: new Date().toISOString(),
    },
  ] as AuditLogRecord[],
};

export async function seedMongoCollectionsIfEmpty(): Promise<void> {
  if (!isMongoConnected()) {
    return;
  }

  try {
    const deptCount = await DepartmentModel.countDocuments();
    if (deptCount === 0) {
      await DepartmentModel.insertMany(
        memoryState.departments.map(({ id: _id, ...rest }) => rest)
      );
    }

    const docCount = await DoctorModel.countDocuments();
    if (docCount === 0) {
      await DoctorModel.insertMany(memoryState.doctors.map(({ id: _id, ...rest }) => rest));
    }

    const patCount = await PatientModel.countDocuments();
    if (patCount === 0) {
      await PatientModel.insertMany(memoryState.patients.map(({ id: _id, ...rest }) => rest));
    }

    const staffCount = await StaffModel.countDocuments();
    if (staffCount === 0) {
      await StaffModel.insertMany(memoryState.staff.map(({ id: _id, ...rest }) => rest));
    }

    const aptCount = await AppointmentModel.countDocuments();
    if (aptCount === 0) {
      await AppointmentModel.insertMany(
        memoryState.appointments.map(({ id: _id, ...rest }) => rest)
      );
    }

    const emrCount = await MedicalRecordModel.countDocuments();
    if (emrCount === 0) {
      await MedicalRecordModel.insertMany(
        memoryState.medicalRecords.map(({ id: _id, ...rest }) => rest)
      );
    }

    const rxCount = await PrescriptionModel.countDocuments();
    if (rxCount === 0) {
      await PrescriptionModel.insertMany(
        memoryState.prescriptions.map(({ id: _id, ...rest }) => rest)
      );
    }

    const medCount = await MedicineModel.countDocuments();
    if (medCount === 0) {
      await MedicineModel.insertMany(memoryState.medicines.map(({ id: _id, ...rest }) => rest));
    }

    const labCount = await LabTestModel.countDocuments();
    if (labCount === 0) {
      await LabTestModel.insertMany(memoryState.labTests.map(({ id: _id, ...rest }) => rest));
    }

    const billCount = await BillModel.countDocuments();
    if (billCount === 0) {
      await BillModel.insertMany(memoryState.bills.map(({ id: _id, ...rest }) => rest));
    }

    const payCount = await PaymentModel.countDocuments();
    if (payCount === 0) {
      await PaymentModel.insertMany(memoryState.payments.map(({ id: _id, ...rest }) => rest));
    }
  } catch (error) {
    console.warn('[MediCore DB] Initial collection seeding warning:', error);
  }
}

export const hmsRepository = {
  async recordAudit(entry: Omit<AuditLogRecord, 'id' | 'timestamp'>): Promise<AuditLogRecord> {
    const timestamp = new Date().toISOString();
    if (isMongoConnected()) {
      const created = await AuditLogModel.create({ ...entry, timestamp });
      return {
        id: String(created._id),
        ...entry,
        timestamp,
      };
    }
    const record: AuditLogRecord = {
      id: makeId('aud'),
      ...entry,
      timestamp,
    };
    memoryState.auditLogs.unshift(record);
    return record;
  },

  async getDepartments(): Promise<DepartmentRecord[]> {
    if (isMongoConnected()) {
      const docs = await DepartmentModel.find().sort({ code: 1 }).lean();
      return docs.map((d) => ({
        id: String(d._id),
        code: d.code,
        name: d.name,
        category: d.category,
        headDoctorName: d.headDoctorName,
        floorLocation: d.floorLocation,
        operatingHours: d.operatingHours,
        summary: d.summary,
        activeBeds: d.activeBeds,
      }));
    }
    return [...memoryState.departments];
  },

  async createDepartment(
    input: Omit<DepartmentRecord, 'id'>
  ): Promise<DepartmentRecord> {
    if (isMongoConnected()) {
      const created = await DepartmentModel.create(input);
      return {
        id: String(created._id),
        ...input,
      };
    }
    const created: DepartmentRecord = {
      id: makeId('dept'),
      ...input,
    };
    memoryState.departments.push(created);
    return created;
  },

  async getDoctors(): Promise<DoctorRecord[]> {
    if (isMongoConnected()) {
      const docs = await DoctorModel.find().sort({ fullName: 1 }).lean();
      return docs.map((d) => ({
        id: String(d._id),
        fullName: d.fullName,
        email: d.email,
        specialization: d.specialization,
        department: d.department,
        licenseNumber: d.licenseNumber,
        experienceYears: d.experienceYears,
        consultationFee: d.consultationFee,
        availableDays: d.availableDays,
        availabilityStatus: d.availabilityStatus,
      }));
    }
    return [...memoryState.doctors];
  },

  async createDoctor(input: Omit<DoctorRecord, 'id'>): Promise<DoctorRecord> {
    if (isMongoConnected()) {
      const created = await DoctorModel.create(input);
      return {
        id: String(created._id),
        ...input,
      };
    }
    const record: DoctorRecord = {
      id: makeId('doc'),
      ...input,
    };
    memoryState.doctors.unshift(record);
    return record;
  },

  async getPatients(): Promise<PatientRecord[]> {
    if (isMongoConnected()) {
      const docs = await PatientModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((p) => ({
        id: String(p._id),
        patientCode: p.patientCode,
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        age: p.age,
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        allergies: p.allergies,
        chronicConditions: p.chronicConditions,
        assignedDoctorName: p.assignedDoctorName,
        status: p.status,
      }));
    }
    return [...memoryState.patients];
  },

  async createPatient(
    input: Omit<PatientRecord, 'id' | 'patientCode'>
  ): Promise<PatientRecord> {
    const patientCode = `PT-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    if (isMongoConnected()) {
      const created = await PatientModel.create({ ...input, patientCode });
      return {
        id: String(created._id),
        patientCode,
        ...input,
      };
    }
    const record: PatientRecord = {
      id: makeId('pat'),
      patientCode,
      ...input,
    };
    memoryState.patients.unshift(record);
    return record;
  },

  async getStaff(): Promise<StaffRecord[]> {
    if (isMongoConnected()) {
      const docs = await StaffModel.find().sort({ staffCode: 1 }).lean();
      return docs.map((s) => ({
        id: String(s._id),
        staffCode: s.staffCode,
        fullName: s.fullName,
        email: s.email,
        roleTitle: s.roleTitle,
        department: s.department,
        shift: s.shift,
        phone: s.phone,
        status: s.status,
      }));
    }
    return [...memoryState.staff];
  },

  async createStaff(input: Omit<StaffRecord, 'id' | 'staffCode'>): Promise<StaffRecord> {
    const staffCode = `STF-${String(Math.floor(420 + Math.random() * 500))}`;
    if (isMongoConnected()) {
      const created = await StaffModel.create({ ...input, staffCode });
      return {
        id: String(created._id),
        staffCode,
        ...input,
      };
    }
    const record: StaffRecord = {
      id: makeId('stf'),
      staffCode,
      ...input,
    };
    memoryState.staff.unshift(record);
    return record;
  },

  async getAppointments(): Promise<AppointmentRecord[]> {
    if (isMongoConnected()) {
      const docs = await AppointmentModel.find().sort({ appointmentDate: -1 }).lean();
      return docs.map((a) => ({
        id: String(a._id),
        appointmentCode: a.appointmentCode,
        patientName: a.patientName,
        patientEmail: a.patientEmail,
        doctorName: a.doctorName,
        department: a.department,
        appointmentDate: a.appointmentDate,
        timeSlot: a.timeSlot,
        reason: a.reason,
        status: a.status,
        consultationNotes: a.consultationNotes || '',
      }));
    }
    return [...memoryState.appointments];
  },

  async createAppointment(
    input: Omit<AppointmentRecord, 'id' | 'appointmentCode' | 'status' | 'consultationNotes'>
  ): Promise<AppointmentRecord> {
    const appointmentCode = `APT-${String(Math.floor(8810 + Math.random() * 1100))}`;
    const payload = {
      ...input,
      appointmentCode,
      status: 'Scheduled' as const,
      consultationNotes: '',
    };
    if (isMongoConnected()) {
      const created = await AppointmentModel.create(payload);
      return {
        id: String(created._id),
        ...payload,
      };
    }
    const record: AppointmentRecord = {
      id: makeId('apt'),
      ...payload,
    };
    memoryState.appointments.unshift(record);
    return record;
  },

  async updateAppointmentStatus(
    id: string,
    status: AppointmentRecord['status'],
    consultationNotes?: string
  ): Promise<AppointmentRecord | null> {
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      const updated = await AppointmentModel.findByIdAndUpdate(
        id,
        {
          status,
          ...(consultationNotes !== undefined ? { consultationNotes } : {}),
        },
        { new: true }
      ).lean();
      if (updated) {
        return {
          id: String(updated._id),
          appointmentCode: updated.appointmentCode,
          patientName: updated.patientName,
          patientEmail: updated.patientEmail,
          doctorName: updated.doctorName,
          department: updated.department,
          appointmentDate: updated.appointmentDate,
          timeSlot: updated.timeSlot,
          reason: updated.reason,
          status: updated.status,
          consultationNotes: updated.consultationNotes || '',
        };
      }
    }

    const found = memoryState.appointments.find((a) => a.id === id);
    if (!found) return null;
    found.status = status;
    if (consultationNotes !== undefined) {
      found.consultationNotes = consultationNotes;
    }
    return found;
  },

  async getMedicalRecords(): Promise<MedicalRecordEntry[]> {
    if (isMongoConnected()) {
      const docs = await MedicalRecordModel.find().sort({ visitDate: -1 }).lean();
      return docs.map((m) => ({
        id: String(m._id),
        recordCode: m.recordCode,
        patientName: m.patientName,
        doctorName: m.doctorName,
        department: m.department,
        diagnosis: m.diagnosis,
        symptoms: m.symptoms,
        vitals: m.vitals,
        clinicalNotes: m.clinicalNotes,
        followUpDate: m.followUpDate,
        visitDate: m.visitDate,
      }));
    }
    return [...memoryState.medicalRecords];
  },

  async createMedicalRecord(
    input: Omit<MedicalRecordEntry, 'id' | 'recordCode'>
  ): Promise<MedicalRecordEntry> {
    const recordCode = `EMR-2026-${String(Math.floor(910 + Math.random() * 900))}`;
    if (isMongoConnected()) {
      const created = await MedicalRecordModel.create({ ...input, recordCode });
      return {
        id: String(created._id),
        recordCode,
        ...input,
      };
    }
    const record: MedicalRecordEntry = {
      id: makeId('emr'),
      recordCode,
      ...input,
    };
    memoryState.medicalRecords.unshift(record);
    return record;
  },

  async getPrescriptions(): Promise<PrescriptionRecord[]> {
    if (isMongoConnected()) {
      const docs = await PrescriptionModel.find().sort({ issuedDate: -1 }).lean();
      return docs.map((r) => ({
        id: String(r._id),
        prescriptionCode: r.prescriptionCode,
        patientName: r.patientName,
        doctorName: r.doctorName,
        diagnosis: r.diagnosis,
        medications: r.medications,
        instructions: r.instructions,
        dispenseStatus: r.dispenseStatus,
        dispensedBy: r.dispensedBy,
        dispensedAt: r.dispensedAt,
        issuedDate: r.issuedDate,
      }));
    }
    return [...memoryState.prescriptions];
  },

  async createPrescription(
    input: Omit<PrescriptionRecord, 'id' | 'prescriptionCode' | 'dispenseStatus'>
  ): Promise<PrescriptionRecord> {
    const prescriptionCode = `RX-2026-${String(Math.floor(310 + Math.random() * 680))}`;
    const payload = {
      ...input,
      prescriptionCode,
      dispenseStatus: 'Pending Pharmacy' as const,
    };
    if (isMongoConnected()) {
      const created = await PrescriptionModel.create(payload);
      return {
        id: String(created._id),
        ...payload,
      };
    }
    const record: PrescriptionRecord = {
      id: makeId('rx'),
      ...payload,
    };
    memoryState.prescriptions.unshift(record);
    return record;
  },

  async dispensePrescription(
    id: string,
    pharmacistName: string
  ): Promise<PrescriptionRecord | null> {
    const dispensedAt = new Date().toISOString().slice(0, 10);
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      const updated = await PrescriptionModel.findByIdAndUpdate(
        id,
        {
          dispenseStatus: 'Dispensed',
          dispensedBy: pharmacistName,
          dispensedAt,
        },
        { new: true }
      ).lean();
      if (updated) {
        return {
          id: String(updated._id),
          prescriptionCode: updated.prescriptionCode,
          patientName: updated.patientName,
          doctorName: updated.doctorName,
          diagnosis: updated.diagnosis,
          medications: updated.medications,
          instructions: updated.instructions,
          dispenseStatus: updated.dispenseStatus,
          dispensedBy: updated.dispensedBy,
          dispensedAt: updated.dispensedAt,
          issuedDate: updated.issuedDate,
        };
      }
    }

    const found = memoryState.prescriptions.find((r) => r.id === id);
    if (!found) return null;
    found.dispenseStatus = 'Dispensed';
    found.dispensedBy = pharmacistName;
    found.dispensedAt = dispensedAt;
    return found;
  },

  async getMedicines(): Promise<MedicineRecord[]> {
    if (isMongoConnected()) {
      const docs = await MedicineModel.find().sort({ name: 1 }).lean();
      return docs.map((m) => ({
        id: String(m._id),
        sku: m.sku,
        name: m.name,
        genericName: m.genericName,
        category: m.category,
        unitPrice: m.unitPrice,
        stockQuantity: m.stockQuantity,
        reorderLevel: m.reorderLevel,
        batchNumber: m.batchNumber,
        expiryDate: m.expiryDate,
        manufacturer: m.manufacturer,
      }));
    }
    return [...memoryState.medicines];
  },

  async createOrRestockMedicine(
    input: Omit<MedicineRecord, 'id'>,
    actorName: string
  ): Promise<MedicineRecord> {
    const transactionCode = `INV-${String(Math.floor(9010 + Math.random() * 900))}`;
    if (isMongoConnected()) {
      const created = await MedicineModel.create(input);
      await InventoryModel.create({
        transactionCode,
        medicineId: created._id,
        medicineName: input.name,
        sku: input.sku,
        movementType: 'Stock In',
        quantityChanged: input.stockQuantity,
        resultingStock: input.stockQuantity,
        batchNumber: input.batchNumber,
        performedBy: actorName,
        notes: 'Initial catalog stock entry',
      });
      return {
        id: String(created._id),
        ...input,
      };
    }

    const record: MedicineRecord = {
      id: makeId('med'),
      ...input,
    };
    memoryState.medicines.unshift(record);
    memoryState.inventoryLogs.unshift({
      id: makeId('inv'),
      transactionCode,
      medicineName: input.name,
      sku: input.sku,
      movementType: 'Stock In',
      quantityChanged: input.stockQuantity,
      resultingStock: input.stockQuantity,
      batchNumber: input.batchNumber,
      performedBy: actorName,
      notes: 'Initial catalog stock entry',
      timestamp: new Date().toISOString(),
    });
    return record;
  },

  async adjustMedicineStock(
    id: string,
    quantityDelta: number,
    actorName: string,
    notes: string
  ): Promise<MedicineRecord | null> {
    const transactionCode = `INV-${String(Math.floor(9010 + Math.random() * 900))}`;
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      const doc = await MedicineModel.findById(id);
      if (!doc) return null;
      doc.stockQuantity = Math.max(0, doc.stockQuantity + quantityDelta);
      await doc.save();

      await InventoryModel.create({
        transactionCode,
        medicineId: doc._id,
        medicineName: doc.name,
        sku: doc.sku,
        movementType: quantityDelta >= 0 ? 'Stock In' : 'Dispensed',
        quantityChanged: quantityDelta,
        resultingStock: doc.stockQuantity,
        batchNumber: doc.batchNumber,
        performedBy: actorName,
        notes,
      });

      return {
        id: String(doc._id),
        sku: doc.sku,
        name: doc.name,
        genericName: doc.genericName,
        category: doc.category,
        unitPrice: doc.unitPrice,
        stockQuantity: doc.stockQuantity,
        reorderLevel: doc.reorderLevel,
        batchNumber: doc.batchNumber,
        expiryDate: doc.expiryDate,
        manufacturer: doc.manufacturer,
      };
    }

    const found = memoryState.medicines.find((m) => m.id === id);
    if (!found) return null;
    found.stockQuantity = Math.max(0, found.stockQuantity + quantityDelta);
    memoryState.inventoryLogs.unshift({
      id: makeId('inv'),
      transactionCode,
      medicineName: found.name,
      sku: found.sku,
      movementType: quantityDelta >= 0 ? 'Stock In' : 'Dispensed',
      quantityChanged: quantityDelta,
      resultingStock: found.stockQuantity,
      batchNumber: found.batchNumber,
      performedBy: actorName,
      notes,
      timestamp: new Date().toISOString(),
    });
    return found;
  },

  async getInventoryLogs(): Promise<InventoryLogRecord[]> {
    if (isMongoConnected()) {
      const docs = await InventoryModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((i) => ({
        id: String(i._id),
        transactionCode: i.transactionCode,
        medicineName: i.medicineName,
        sku: i.sku,
        movementType: i.movementType,
        quantityChanged: i.quantityChanged,
        resultingStock: i.resultingStock,
        batchNumber: i.batchNumber,
        performedBy: i.performedBy,
        notes: i.notes,
        timestamp: i.createdAt ? new Date(i.createdAt).toISOString() : new Date().toISOString(),
      }));
    }
    return [...memoryState.inventoryLogs];
  },

  async getLabTests(): Promise<LabTestRecord[]> {
    if (isMongoConnected()) {
      const docs = await LabTestModel.find().sort({ requestedDate: -1 }).lean();
      return docs.map((l) => ({
        id: String(l._id),
        testCode: l.testCode,
        patientName: l.patientName,
        requestedByDoctor: l.requestedByDoctor,
        testName: l.testName,
        category: l.category,
        priority: l.priority,
        status: l.status,
        resultSummary: l.resultSummary,
        referenceRange: l.referenceRange,
        technicianName: l.technicianName,
        requestedDate: l.requestedDate,
        completedDate: l.completedDate,
      }));
    }
    return [...memoryState.labTests];
  },

  async createLabTest(
    input: Omit<
      LabTestRecord,
      'id' | 'testCode' | 'status' | 'resultSummary' | 'technicianName' | 'requestedDate'
    >
  ): Promise<LabTestRecord> {
    const testCode = `LAB-2026-${String(Math.floor(75 + Math.random() * 800))}`;
    const payload: Omit<LabTestRecord, 'id'> = {
      ...input,
      testCode,
      status: 'Requested',
      resultSummary: 'Awaiting specimen collection',
      technicianName: 'Pending Assignment',
      requestedDate: new Date().toISOString().slice(0, 10),
    };
    if (isMongoConnected()) {
      const created = await LabTestModel.create(payload);
      return {
        id: String(created._id),
        ...payload,
      };
    }
    const record: LabTestRecord = {
      id: makeId('lab'),
      ...payload,
    };
    memoryState.labTests.unshift(record);
    return record;
  },

  async updateLabTest(
    id: string,
    update: {
      status: LabTestRecord['status'];
      resultSummary: string;
      technicianName: string;
    }
  ): Promise<LabTestRecord | null> {
    const completedDate =
      update.status === 'Completed' ? new Date().toISOString().slice(0, 10) : undefined;
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      const updated = await LabTestModel.findByIdAndUpdate(
        id,
        {
          ...update,
          ...(completedDate ? { completedDate } : {}),
        },
        { new: true }
      ).lean();
      if (updated) {
        return {
          id: String(updated._id),
          testCode: updated.testCode,
          patientName: updated.patientName,
          requestedByDoctor: updated.requestedByDoctor,
          testName: updated.testName,
          category: updated.category,
          priority: updated.priority,
          status: updated.status,
          resultSummary: updated.resultSummary,
          referenceRange: updated.referenceRange,
          technicianName: updated.technicianName,
          requestedDate: updated.requestedDate,
          completedDate: updated.completedDate,
        };
      }
    }

    const found = memoryState.labTests.find((l) => l.id === id);
    if (!found) return null;
    found.status = update.status;
    found.resultSummary = update.resultSummary;
    found.technicianName = update.technicianName;
    if (completedDate) {
      found.completedDate = completedDate;
    }
    return found;
  },

  async getBills(): Promise<BillRecord[]> {
    if (isMongoConnected()) {
      const docs = await BillModel.find().sort({ issuedDate: -1 }).lean();
      return docs.map((b) => ({
        id: String(b._id),
        invoiceNumber: b.invoiceNumber,
        patientName: b.patientName,
        patientEmail: b.patientEmail,
        items: b.items,
        totalAmount: b.totalAmount,
        paidAmount: b.paidAmount,
        paymentStatus: b.paymentStatus,
        paymentMethod: b.paymentMethod,
        issuedDate: b.issuedDate,
        dueDate: b.dueDate,
      }));
    }
    return [...memoryState.bills];
  },

  async createBill(
    input: Omit<
      BillRecord,
      'id' | 'invoiceNumber' | 'totalAmount' | 'paidAmount' | 'paymentStatus' | 'issuedDate'
    >
  ): Promise<BillRecord> {
    const invoiceNumber = `INV-2026-${String(Math.floor(510 + Math.random() * 480))}`;
    const totalAmount = input.items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const issuedDate = new Date().toISOString().slice(0, 10);
    const payload: Omit<BillRecord, 'id'> = {
      ...input,
      invoiceNumber,
      totalAmount,
      paidAmount: 0,
      paymentStatus: 'Pending',
      issuedDate,
    };

    if (isMongoConnected()) {
      const created = await BillModel.create(payload);
      return {
        id: String(created._id),
        ...payload,
      };
    }

    const record: BillRecord = {
      id: makeId('bil'),
      ...payload,
    };
    memoryState.bills.unshift(record);
    return record;
  },

  async recordBillPayment(
    billId: string,
    method: PaymentRecord['method'],
    processedBy: string
  ): Promise<{ bill: BillRecord; payment: PaymentRecord } | null> {
    const receiptNumber = `RCP-2026-${String(Math.floor(100 + Math.random() * 890))}`;
    const paidAt = new Date().toISOString();

    if (isMongoConnected() && mongoose.isValidObjectId(billId)) {
      const billDoc = await BillModel.findById(billId);
      if (!billDoc) return null;
      billDoc.paidAmount = billDoc.totalAmount;
      billDoc.paymentStatus = 'Paid';
      billDoc.paymentMethod = method;
      await billDoc.save();

      const payDoc = await PaymentModel.create({
        receiptNumber,
        billId: billDoc._id,
        invoiceNumber: billDoc.invoiceNumber,
        patientName: billDoc.patientName,
        amount: billDoc.totalAmount,
        method,
        processedBy,
        paidAt,
      });

      return {
        bill: {
          id: String(billDoc._id),
          invoiceNumber: billDoc.invoiceNumber,
          patientName: billDoc.patientName,
          patientEmail: billDoc.patientEmail,
          items: billDoc.items,
          totalAmount: billDoc.totalAmount,
          paidAmount: billDoc.paidAmount,
          paymentStatus: billDoc.paymentStatus,
          paymentMethod: billDoc.paymentMethod,
          issuedDate: billDoc.issuedDate,
          dueDate: billDoc.dueDate,
        },
        payment: {
          id: String(payDoc._id),
          receiptNumber,
          invoiceNumber: billDoc.invoiceNumber,
          patientName: billDoc.patientName,
          amount: billDoc.totalAmount,
          method,
          processedBy,
          paidAt,
        },
      };
    }

    const foundBill = memoryState.bills.find((b) => b.id === billId);
    if (!foundBill) return null;
    foundBill.paidAmount = foundBill.totalAmount;
    foundBill.paymentStatus = 'Paid';
    foundBill.paymentMethod = method;

    const payment: PaymentRecord = {
      id: makeId('pay'),
      receiptNumber,
      invoiceNumber: foundBill.invoiceNumber,
      patientName: foundBill.patientName,
      amount: foundBill.totalAmount,
      method,
      processedBy,
      paidAt,
    };
    memoryState.payments.unshift(payment);
    return { bill: foundBill, payment };
  },

  async getPayments(): Promise<PaymentRecord[]> {
    if (isMongoConnected()) {
      const docs = await PaymentModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((p) => ({
        id: String(p._id),
        receiptNumber: p.receiptNumber,
        invoiceNumber: p.invoiceNumber,
        patientName: p.patientName,
        amount: p.amount,
        method: p.method,
        processedBy: p.processedBy,
        paidAt: p.paidAt,
      }));
    }
    return [...memoryState.payments];
  },

  async getAuditLogs(): Promise<AuditLogRecord[]> {
    if (isMongoConnected()) {
      const docs = await AuditLogModel.find().sort({ createdAt: -1 }).limit(100).lean();
      return docs.map((a) => ({
        id: String(a._id),
        action: a.action,
        module: a.module,
        actorName: a.actorName,
        actorRole: a.actorRole,
        targetId: a.targetId,
        details: a.details,
        timestamp: a.timestamp,
      }));
    }
    return [...memoryState.auditLogs];
  },
};
