import axios, { AxiosError } from 'axios';

export type UserRole = 'admin' | 'doctor' | 'patient' | 'pharmacist' | 'lab_staff';

export interface FieldValidationError {
  field: string;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface HealthStatusData {
  service: string;
  phase: {
    current: number;
    total: number;
    title: string;
    nextPhase: string;
  };
  environment: string;
  nodeVersion: string;
  uptimeSeconds: number;
  database: {
    provider: string;
    uri: string;
    dbName: string;
    mode: 'mongodb' | 'memory-fallback';
    connected: boolean;
    connectionState: string;
    mongooseModelsCount: number;
  };
  securityControls: string[];
  checkedAt: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuthSessionData {
  user: UserProfile;
  accessToken: string;
}

export interface AuthStatusData {
  adminBootstrapAvailable: boolean;
  registeredUsersCount: number;
  currentUser?: UserProfile | null;
  registeredAccounts: Array<{
    fullName: string;
    email: string;
    role: UserRole;
    department: string;
  }>;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  department?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiErrorDetails {
  message: string;
  fieldErrors: Record<string, string>;
}

export interface HmsOverviewData {
  database: {
    connected: boolean;
    mode: 'mongodb' | 'memory-fallback';
    uri: string;
    dbName: string;
  };
  analytics: {
    departmentsCount: number;
    doctorsCount: number;
    patientsCount: number;
    staffCount: number;
    appointmentsCount: number;
    pendingAppointmentsCount: number;
    medicalRecordsCount: number;
    prescriptionsCount: number;
    pendingPrescriptionsCount: number;
    medicinesCount: number;
    lowStockCount: number;
    labTestsCount: number;
    pendingLabTestsCount: number;
    totalRevenue: number;
    outstandingRevenue: number;
  };
  departments: Array<{
    id: string;
    code: string;
    name: string;
    category: string;
    headDoctorName: string;
    floorLocation: string;
    operatingHours: string;
    summary: string;
    activeBeds: number;
  }>;
  doctors: Array<{
    id: string;
    fullName: string;
    email: string;
    specialization: string;
    department: string;
    licenseNumber: string;
    experienceYears: number;
    consultationFee: number;
    availableDays: string[];
    availabilityStatus: string;
  }>;
  patients: Array<{
    id: string;
    patientCode: string;
    fullName: string;
    email: string;
    phone: string;
    age: number;
    gender: string;
    bloodGroup: string;
    allergies: string[];
    chronicConditions: string[];
    assignedDoctorName: string;
    status: string;
  }>;
  staff: Array<{
    id: string;
    staffCode: string;
    fullName: string;
    email: string;
    roleTitle: string;
    department: string;
    shift: string;
    phone: string;
    status: string;
  }>;
  appointments: Array<{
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
  }>;
  medicalRecords: Array<{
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
  }>;
  prescriptions: Array<{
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
  }>;
  medicines: Array<{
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
  }>;
  inventoryLogs: Array<{
    id: string;
    transactionCode: string;
    medicineName: string;
    sku: string;
    movementType: string;
    quantityChanged: number;
    resultingStock: number;
    batchNumber: string;
    performedBy: string;
    notes: string;
    timestamp: string;
  }>;
  labTests: Array<{
    id: string;
    testCode: string;
    patientName: string;
    requestedByDoctor: string;
    testName: string;
    category: string;
    priority: string;
    status: 'Requested' | 'Sample Collected' | 'Processing' | 'Completed';
    resultSummary: string;
    referenceRange: string;
    technicianName: string;
    requestedDate: string;
    completedDate?: string;
  }>;
  bills: Array<{
    id: string;
    invoiceNumber: string;
    patientName: string;
    patientEmail: string;
    items: Array<{
      description: string;
      category: string;
      amount: number;
    }>;
    totalAmount: number;
    paidAmount: number;
    paymentStatus: 'Pending' | 'Paid' | 'Partially Paid';
    paymentMethod?: string;
    issuedDate: string;
    dueDate: string;
  }>;
  payments: Array<{
    id: string;
    receiptNumber: string;
    invoiceNumber: string;
    patientName: string;
    amount: number;
    method: string;
    processedBy: string;
    paidAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    module: string;
    actorName: string;
    actorRole: string;
    targetId: string;
    details: string;
    timestamp: string;
  }>;
}

// Held strictly in JS memory (never stored in localStorage or sessionStorage)
let inMemoryAccessToken: string | null = null;

export function setAuthAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAuthAccessToken(): string | null {
  return inMemoryAccessToken;
}

function resolveApiBaseUrl(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return '/api/v1';
  }
  if (trimmed === '/api/v1' || trimmed === '/api') {
    return trimmed;
  }
  if (/^https?:\/\/.+\/api(\/v1)?$/i.test(trimmed)) {
    return trimmed.replace(/\/+$/, '');
  }
  return '/api/v1';
}

const apiBaseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

export function extractApiErrorDetails(error: unknown): ApiErrorDetails {
  const fieldErrors: Record<string, string> = {};

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      message?: string;
      errors?: FieldValidationError[];
    }>;
    const responseData = axiosError.response?.data;
    if (Array.isArray(responseData?.errors)) {
      for (const item of responseData.errors) {
        if (item.field && item.message && !fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
    if (responseData?.message) {
      return { message: responseData.message, fieldErrors };
    }
    if (axiosError.message) {
      return { message: axiosError.message, fieldErrors };
    }
  }

  if (error instanceof Error) {
    return { message: error.message, fieldErrors };
  }

  return {
    message: 'An unexpected error occurred while communicating with the server.',
    fieldErrors,
  };
}

export function extractApiErrorMessage(error: unknown): string {
  return extractApiErrorDetails(error).message;
}

export const healthService = {
  async getStatus(): Promise<ApiEnvelope<HealthStatusData>> {
    const response = await apiClient.get<ApiEnvelope<HealthStatusData>>('/health');
    return response.data;
  },
};

export const authService = {
  async getStatus(): Promise<ApiEnvelope<AuthStatusData>> {
    const response = await apiClient.get<ApiEnvelope<AuthStatusData>>('/auth/status');
    return response.data;
  },

  async register(payload: RegisterPayload): Promise<ApiEnvelope<AuthSessionData>> {
    const response = await apiClient.post<ApiEnvelope<AuthSessionData>>('/auth/register', payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<ApiEnvelope<AuthSessionData>> {
    const response = await apiClient.post<ApiEnvelope<AuthSessionData>>('/auth/login', payload);
    return response.data;
  },

  async resetPassword(payload: {
    email: string;
    newPassword: string;
  }): Promise<ApiEnvelope<AuthSessionData>> {
    const response = await apiClient.post<ApiEnvelope<AuthSessionData>>(
      '/auth/reset-password',
      payload
    );
    return response.data;
  },

  async logout(): Promise<ApiEnvelope<{ loggedOut: boolean }>> {
    const response = await apiClient.post<ApiEnvelope<{ loggedOut: boolean }>>('/auth/logout');
    return response.data;
  },

  async getCurrentUser(): Promise<ApiEnvelope<{ user: UserProfile }>> {
    const response = await apiClient.get<ApiEnvelope<{ user: UserProfile }>>('/auth/me');
    return response.data;
  },
};

export const hmsService = {
  async getOverview(): Promise<ApiEnvelope<HmsOverviewData>> {
    const response = await apiClient.get<ApiEnvelope<HmsOverviewData>>('/hms/overview');
    return response.data;
  },

  async createDepartment(payload: {
    code: string;
    name: string;
    category: string;
    headDoctorName: string;
    floorLocation: string;
    operatingHours: string;
    summary: string;
    activeBeds: number;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/departments', payload);
    return response.data;
  },

  async createDoctor(payload: {
    fullName: string;
    email: string;
    specialization: string;
    department: string;
    licenseNumber: string;
    experienceYears: number;
    consultationFee: number;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/doctors', payload);
    return response.data;
  },

  async createPatient(payload: {
    fullName: string;
    email: string;
    phone: string;
    age: number;
    gender: string;
    bloodGroup: string;
    allergies: string;
    chronicConditions: string;
    assignedDoctorName: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/patients', payload);
    return response.data;
  },

  async createStaff(payload: {
    fullName: string;
    email: string;
    roleTitle: string;
    department: string;
    shift: string;
    phone: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/staff', payload);
    return response.data;
  },

  async createAppointment(payload: {
    patientName?: string;
    patientEmail?: string;
    doctorName: string;
    department: string;
    appointmentDate: string;
    timeSlot: string;
    reason: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/appointments', payload);
    return response.data;
  },

  async updateAppointmentStatus(
    id: string,
    status: 'Scheduled' | 'Accepted' | 'Completed' | 'Rejected' | 'Cancelled',
    consultationNotes?: string
  ): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.patch(`/hms/appointments/${id}/status`, {
      status,
      ...(consultationNotes !== undefined ? { consultationNotes } : {}),
    });
    return response.data;
  },

  async createMedicalRecord(payload: {
    patientName: string;
    diagnosis: string;
    symptoms: string;
    bloodPressure: string;
    heartRateBpm: number;
    temperatureC: number;
    spo2Percent: number;
    clinicalNotes: string;
    followUpDate?: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/medical-records', payload);
    return response.data;
  },

  async createPrescription(payload: {
    patientName: string;
    diagnosis: string;
    medicineName: string;
    dosage: string;
    frequency: string;
    durationDays: number;
    quantity: number;
    instructions: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/prescriptions', payload);
    return response.data;
  },

  async dispensePrescription(id: string): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.patch(`/hms/prescriptions/${id}/dispense`);
    return response.data;
  },

  async createMedicine(payload: {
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
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/medicines', payload);
    return response.data;
  },

  async adjustMedicineStock(
    id: string,
    quantityDelta: number,
    notes: string
  ): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.patch(`/hms/medicines/${id}/stock`, {
      quantityDelta,
      notes,
    });
    return response.data;
  },

  async createLabTest(payload: {
    patientName: string;
    testName: string;
    category: string;
    priority: string;
    referenceRange: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/lab-tests', payload);
    return response.data;
  },

  async updateLabTest(
    id: string,
    status: 'Requested' | 'Sample Collected' | 'Processing' | 'Completed',
    resultSummary: string
  ): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.patch(`/hms/lab-tests/${id}`, {
      status,
      resultSummary,
    });
    return response.data;
  },

  async createBill(payload: {
    patientName: string;
    patientEmail: string;
    description: string;
    category: string;
    amount: number;
    dueDate: string;
  }): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post('/hms/bills', payload);
    return response.data;
  },

  async payBill(id: string, method: string): Promise<ApiEnvelope<unknown>> {
    const response = await apiClient.post(`/hms/bills/${id}/pay`, { method });
    return response.data;
  },
};
