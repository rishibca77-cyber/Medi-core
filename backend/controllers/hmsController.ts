import type { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db';
import type { AuthenticatedRequest } from '../middleware/authMiddleware';
import { hmsRepository } from '../services/hmsRepository';
import { ApiError } from '../utils/apiError';
import { asyncHandler, sendApiResponse } from '../utils/apiResponse';

export const getHmsOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [
    departments,
    doctors,
    patients,
    staff,
    appointments,
    medicalRecords,
    prescriptions,
    medicines,
    inventoryLogs,
    labTests,
    bills,
    payments,
    auditLogs,
  ] = await Promise.all([
    hmsRepository.getDepartments(),
    hmsRepository.getDoctors(),
    hmsRepository.getPatients(),
    hmsRepository.getStaff(),
    hmsRepository.getAppointments(),
    hmsRepository.getMedicalRecords(),
    hmsRepository.getPrescriptions(),
    hmsRepository.getMedicines(),
    hmsRepository.getInventoryLogs(),
    hmsRepository.getLabTests(),
    hmsRepository.getBills(),
    hmsRepository.getPayments(),
    hmsRepository.getAuditLogs(),
  ]);

  const totalRevenue = bills.reduce((sum, bill) => sum + bill.paidAmount, 0);
  const outstandingRevenue = bills.reduce(
    (sum, bill) => sum + Math.max(0, bill.totalAmount - bill.paidAmount),
    0
  );
  const lowStockCount = medicines.filter((m) => m.stockQuantity <= m.reorderLevel).length;

  sendApiResponse(
    res,
    200,
    {
      database: getDatabaseStatus(),
      analytics: {
        departmentsCount: departments.length,
        doctorsCount: doctors.length,
        patientsCount: patients.length,
        staffCount: staff.length,
        appointmentsCount: appointments.length,
        pendingAppointmentsCount: appointments.filter((a) => a.status === 'Scheduled').length,
        medicalRecordsCount: medicalRecords.length,
        prescriptionsCount: prescriptions.length,
        pendingPrescriptionsCount: prescriptions.filter(
          (r) => r.dispenseStatus === 'Pending Pharmacy'
        ).length,
        medicinesCount: medicines.length,
        lowStockCount,
        labTestsCount: labTests.length,
        pendingLabTestsCount: labTests.filter((l) => l.status !== 'Completed').length,
        totalRevenue,
        outstandingRevenue,
      },
      departments,
      doctors,
      patients,
      staff,
      appointments,
      medicalRecords,
      prescriptions,
      medicines,
      inventoryLogs,
      labTests,
      bills,
      payments,
      auditLogs,
    },
    'MediCore HMS snapshot retrieved'
  );
});

export const getPublicDirectory = asyncHandler(async (_req: Request, res: Response) => {
  const [departments, doctors] = await Promise.all([
    hmsRepository.getDepartments(),
    hmsRepository.getDoctors(),
  ]);
  sendApiResponse(res, 200, { departments, doctors }, 'Public clinical directory retrieved');
});

export const createDepartment = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { code, name, category, headDoctorName, floorLocation, operatingHours, summary, activeBeds } =
      req.body ?? {};
    if (!code || !name || !headDoctorName || !summary) {
      throw new ApiError(400, 'Code, department name, head doctor, and summary are required.');
    }

    const created = await hmsRepository.createDepartment({
      code: String(code).trim().toUpperCase(),
      name: String(name).trim(),
      category: category || 'Clinical Care',
      headDoctorName: String(headDoctorName).trim(),
      floorLocation: String(floorLocation || 'Main Wing · Floor 2').trim(),
      operatingHours: String(operatingHours || '24/7 Clinical Coverage').trim(),
      summary: String(summary).trim(),
      activeBeds: Number(activeBeds ?? 20),
    });

    await hmsRepository.recordAudit({
      action: 'DEPARTMENT_CREATED',
      module: 'Departments',
      actorName: req.user?.fullName || 'Administrator',
      actorRole: req.user?.role || 'admin',
      targetId: created.code,
      details: `Added department ${created.name} (${created.code})`,
    });

    sendApiResponse(res, 201, { department: created }, 'Department created');
  }
);

export const createDoctor = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    fullName,
    email,
    specialization,
    department,
    licenseNumber,
    experienceYears,
    consultationFee,
  } = req.body ?? {};

  if (!fullName || !email || !specialization || !department || !licenseNumber) {
    throw new ApiError(
      400,
      'Full name, email, specialization, department, and license number are required.'
    );
  }

  const created = await hmsRepository.createDoctor({
    fullName: String(fullName).trim(),
    email: String(email).trim().toLowerCase(),
    specialization: String(specialization).trim(),
    department: String(department).trim(),
    licenseNumber: String(licenseNumber).trim().toUpperCase(),
    experienceYears: Number(experienceYears ?? 5),
    consultationFee: Number(consultationFee ?? 150),
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    availabilityStatus: 'Available',
  });

  await hmsRepository.recordAudit({
    action: 'DOCTOR_ADDED',
    module: 'Doctors',
    actorName: req.user?.fullName || 'Administrator',
    actorRole: req.user?.role || 'admin',
    targetId: created.licenseNumber,
    details: `Onboarded ${created.fullName} (${created.specialization})`,
  });

  sendApiResponse(res, 201, { doctor: created }, 'Doctor added to clinical directory');
});

export const createPatient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    fullName,
    email,
    phone,
    age,
    gender,
    bloodGroup,
    allergies,
    chronicConditions,
    assignedDoctorName,
    status,
  } = req.body ?? {};

  if (!fullName || !email || !phone || !bloodGroup) {
    throw new ApiError(400, 'Patient name, email, phone, and blood group are required.');
  }

  const created = await hmsRepository.createPatient({
    fullName: String(fullName).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    age: Number(age ?? 35),
    gender: gender || 'Female',
    bloodGroup: String(bloodGroup).trim(),
    allergies: Array.isArray(allergies)
      ? allergies
      : String(allergies || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    chronicConditions: Array.isArray(chronicConditions)
      ? chronicConditions
      : String(chronicConditions || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    assignedDoctorName: String(assignedDoctorName || 'Dr. Elena Vance').trim(),
    status: status || 'Outpatient',
  });

  await hmsRepository.recordAudit({
    action: 'PATIENT_REGISTERED',
    module: 'Patients',
    actorName: req.user?.fullName || 'Clinical Staff',
    actorRole: req.user?.role || 'admin',
    targetId: created.patientCode,
    details: `Registered patient ${created.fullName} (${created.patientCode})`,
  });

  sendApiResponse(res, 201, { patient: created }, 'Patient registered');
});

export const createStaff = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { fullName, email, roleTitle, department, shift, phone } = req.body ?? {};
  if (!fullName || !email || !roleTitle || !department || !phone) {
    throw new ApiError(400, 'Name, email, role title, department, and phone are required.');
  }

  const created = await hmsRepository.createStaff({
    fullName: String(fullName).trim(),
    email: String(email).trim().toLowerCase(),
    roleTitle,
    department: String(department).trim(),
    shift: shift || 'Morning (07:00 - 15:00)',
    phone: String(phone).trim(),
    status: 'Active',
  });

  await hmsRepository.recordAudit({
    action: 'STAFF_ADDED',
    module: 'Staff',
    actorName: req.user?.fullName || 'Administrator',
    actorRole: req.user?.role || 'admin',
    targetId: created.staffCode,
    details: `Added ${created.roleTitle} ${created.fullName}`,
  });

  sendApiResponse(res, 201, { staff: created }, 'Hospital staff member added');
});

export const createAppointment = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { patientName, patientEmail, doctorName, department, appointmentDate, timeSlot, reason } =
      req.body ?? {};

    const resolvedPatientName = String(patientName || req.user?.fullName || '').trim();
    const resolvedPatientEmail = String(patientEmail || req.user?.email || '').trim().toLowerCase();

    if (!resolvedPatientName || !doctorName || !department || !appointmentDate || !timeSlot || !reason) {
      throw new ApiError(
        400,
        'Patient, doctor, department, appointment date, time slot, and reason are required.'
      );
    }

    const created = await hmsRepository.createAppointment({
      patientName: resolvedPatientName,
      patientEmail: resolvedPatientEmail || 'patient@medicore.test',
      doctorName: String(doctorName).trim(),
      department: String(department).trim(),
      appointmentDate: String(appointmentDate).trim(),
      timeSlot: String(timeSlot).trim(),
      reason: String(reason).trim(),
    });

    await hmsRepository.recordAudit({
      action: 'APPOINTMENT_BOOKED',
      module: 'Appointments',
      actorName: req.user?.fullName || resolvedPatientName,
      actorRole: req.user?.role || 'patient',
      targetId: created.appointmentCode,
      details: `Booked appointment ${created.appointmentCode} with ${created.doctorName} on ${created.appointmentDate}`,
    });

    sendApiResponse(res, 201, { appointment: created }, 'Appointment booked');
  }
);

export const updateAppointmentStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { status, consultationNotes } = req.body ?? {};
    const allowedStatuses = ['Scheduled', 'Accepted', 'Completed', 'Rejected', 'Cancelled'];
    if (!status || !allowedStatuses.includes(status)) {
      throw new ApiError(400, 'Provide a valid appointment status.');
    }

    const updated = await hmsRepository.updateAppointmentStatus(
      String(id),
      status,
      consultationNotes !== undefined ? String(consultationNotes) : undefined
    );
    if (!updated) {
      throw new ApiError(404, 'Appointment not found.');
    }

    await hmsRepository.recordAudit({
      action: `APPOINTMENT_${String(status).toUpperCase()}`,
      module: 'Appointments',
      actorName: req.user?.fullName || 'Doctor',
      actorRole: req.user?.role || 'doctor',
      targetId: updated.appointmentCode,
      details: `Updated ${updated.appointmentCode} status to ${updated.status}`,
    });

    sendApiResponse(res, 200, { appointment: updated }, `Appointment marked as ${status}`);
  }
);

export const createMedicalRecord = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const {
      patientName,
      doctorName,
      department,
      diagnosis,
      symptoms,
      bloodPressure,
      heartRateBpm,
      temperatureC,
      spo2Percent,
      clinicalNotes,
      followUpDate,
    } = req.body ?? {};

    if (!patientName || !diagnosis || !clinicalNotes) {
      throw new ApiError(400, 'Patient name, diagnosis, and clinical notes are required.');
    }

    const created = await hmsRepository.createMedicalRecord({
      patientName: String(patientName).trim(),
      doctorName: String(doctorName || req.user?.fullName || 'Dr. Elena Vance').trim(),
      department: String(department || req.user?.department || 'Cardiology & Vascular Care').trim(),
      diagnosis: String(diagnosis).trim(),
      symptoms: Array.isArray(symptoms)
        ? symptoms
        : String(symptoms || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      vitals: {
        bloodPressure: String(bloodPressure || '120/80 mmHg').trim(),
        heartRateBpm: Number(heartRateBpm ?? 72),
        temperatureC: Number(temperatureC ?? 36.8),
        spo2Percent: Number(spo2Percent ?? 98),
      },
      clinicalNotes: String(clinicalNotes).trim(),
      followUpDate: followUpDate ? String(followUpDate).trim() : undefined,
      visitDate: new Date().toISOString().slice(0, 10),
    });

    await hmsRepository.recordAudit({
      action: 'EMR_CREATED',
      module: 'Medical Records',
      actorName: req.user?.fullName || created.doctorName,
      actorRole: req.user?.role || 'doctor',
      targetId: created.recordCode,
      details: `Recorded diagnosis "${created.diagnosis}" for ${created.patientName}`,
    });

    sendApiResponse(res, 201, { medicalRecord: created }, 'Electronic medical record saved');
  }
);

export const createPrescription = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const {
      patientName,
      doctorName,
      diagnosis,
      medicineName,
      dosage,
      frequency,
      durationDays,
      quantity,
      instructions,
    } = req.body ?? {};

    if (!patientName || !diagnosis || !medicineName || !dosage || !frequency) {
      throw new ApiError(
        400,
        'Patient name, diagnosis, medicine name, dosage, and frequency are required.'
      );
    }

    const created = await hmsRepository.createPrescription({
      patientName: String(patientName).trim(),
      doctorName: String(doctorName || req.user?.fullName || 'Dr. Elena Vance').trim(),
      diagnosis: String(diagnosis).trim(),
      medications: [
        {
          medicineName: String(medicineName).trim(),
          dosage: String(dosage).trim(),
          frequency: String(frequency).trim(),
          durationDays: Number(durationDays ?? 14),
          quantity: Number(quantity ?? 14),
        },
      ],
      instructions: String(instructions || 'Take after meals with water.').trim(),
      issuedDate: new Date().toISOString().slice(0, 10),
    });

    await hmsRepository.recordAudit({
      action: 'PRESCRIPTION_ISSUED',
      module: 'Prescriptions',
      actorName: req.user?.fullName || created.doctorName,
      actorRole: req.user?.role || 'doctor',
      targetId: created.prescriptionCode,
      details: `Issued prescription ${created.prescriptionCode} for ${created.patientName}`,
    });

    sendApiResponse(res, 201, { prescription: created }, 'Prescription created');
  }
);

export const dispensePrescription = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const pharmacistName = req.user?.fullName || 'Claire Bennett';

    const updated = await hmsRepository.dispensePrescription(String(id), pharmacistName);
    if (!updated) {
      throw new ApiError(404, 'Prescription not found.');
    }

    await hmsRepository.recordAudit({
      action: 'PRESCRIPTION_DISPENSED',
      module: 'Pharmacy',
      actorName: pharmacistName,
      actorRole: req.user?.role || 'pharmacist',
      targetId: updated.prescriptionCode,
      details: `Dispensed ${updated.prescriptionCode} to ${updated.patientName}`,
    });

    sendApiResponse(res, 200, { prescription: updated }, 'Prescription marked as dispensed');
  }
);

export const createMedicine = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    sku,
    name,
    genericName,
    category,
    unitPrice,
    stockQuantity,
    reorderLevel,
    batchNumber,
    expiryDate,
    manufacturer,
  } = req.body ?? {};

  if (!sku || !name || !genericName || !batchNumber || !expiryDate) {
    throw new ApiError(
      400,
      'SKU, medicine name, generic name, batch number, and expiry date are required.'
    );
  }

  const actorName = req.user?.fullName || 'Claire Bennett';
  const created = await hmsRepository.createOrRestockMedicine(
    {
      sku: String(sku).trim().toUpperCase(),
      name: String(name).trim(),
      genericName: String(genericName).trim(),
      category: String(category || 'General Medicine').trim(),
      unitPrice: Number(unitPrice ?? 1.25),
      stockQuantity: Number(stockQuantity ?? 100),
      reorderLevel: Number(reorderLevel ?? 40),
      batchNumber: String(batchNumber).trim().toUpperCase(),
      expiryDate: String(expiryDate).trim(),
      manufacturer: String(manufacturer || 'MediCore Pharma').trim(),
    },
    actorName
  );

  await hmsRepository.recordAudit({
    action: 'MEDICINE_ADDED',
    module: 'Pharmacy Inventory',
    actorName,
    actorRole: req.user?.role || 'pharmacist',
    targetId: created.sku,
    details: `Added ${created.name} (${created.stockQuantity} units, batch ${created.batchNumber})`,
  });

  sendApiResponse(res, 201, { medicine: created }, 'Medicine added to pharmacy inventory');
});

export const adjustMedicineStock = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { quantityDelta, notes } = req.body ?? {};
    const parsedDelta = Number(quantityDelta);
    if (!Number.isFinite(parsedDelta) || parsedDelta === 0) {
      throw new ApiError(400, 'Provide a non-zero stock quantity adjustment.');
    }

    const actorName = req.user?.fullName || 'Claire Bennett';
    const updated = await hmsRepository.adjustMedicineStock(
      String(id),
      parsedDelta,
      actorName,
      String(notes || (parsedDelta > 0 ? 'Batch restock' : 'Dispensing adjustment')).trim()
    );
    if (!updated) {
      throw new ApiError(404, 'Medicine not found.');
    }

    await hmsRepository.recordAudit({
      action: 'INVENTORY_ADJUSTED',
      module: 'Pharmacy Inventory',
      actorName,
      actorRole: req.user?.role || 'pharmacist',
      targetId: updated.sku,
      details: `Adjusted ${updated.name} by ${parsedDelta > 0 ? `+${parsedDelta}` : parsedDelta} (stock: ${updated.stockQuantity})`,
    });

    sendApiResponse(res, 200, { medicine: updated }, 'Inventory stock updated');
  }
);

export const createLabTest = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { patientName, requestedByDoctor, testName, category, priority, referenceRange } =
    req.body ?? {};

  if (!patientName || !testName) {
    throw new ApiError(400, 'Patient name and test name are required.');
  }

  const created = await hmsRepository.createLabTest({
    patientName: String(patientName).trim(),
    requestedByDoctor: String(requestedByDoctor || req.user?.fullName || 'Dr. Elena Vance').trim(),
    testName: String(testName).trim(),
    category: category || 'Biochemistry',
    priority: priority || 'Routine',
    referenceRange: String(referenceRange || 'Standard clinical adult range').trim(),
  });

  await hmsRepository.recordAudit({
    action: 'LAB_TEST_REQUESTED',
    module: 'Laboratory',
    actorName: req.user?.fullName || created.requestedByDoctor,
    actorRole: req.user?.role || 'doctor',
    targetId: created.testCode,
    details: `Ordered ${created.testName} (${created.priority}) for ${created.patientName}`,
  });

  sendApiResponse(res, 201, { labTest: created }, 'Laboratory test requisition created');
});

export const updateLabTest = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, resultSummary } = req.body ?? {};
  const allowedStatuses = ['Requested', 'Sample Collected', 'Processing', 'Completed'];
  if (!status || !allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Provide a valid laboratory test status.');
  }

  const technicianName = req.user?.fullName || 'Devon Brooks';
  const updated = await hmsRepository.updateLabTest(String(id), {
    status,
    resultSummary: String(resultSummary || 'Result verified by clinical pathology').trim(),
    technicianName,
  });

  if (!updated) {
    throw new ApiError(404, 'Laboratory test not found.');
  }

  await hmsRepository.recordAudit({
    action: 'LAB_TEST_UPDATED',
    module: 'Laboratory',
    actorName: technicianName,
    actorRole: req.user?.role || 'lab_staff',
    targetId: updated.testCode,
    details: `Updated ${updated.testCode} to ${updated.status}`,
  });

  sendApiResponse(res, 200, { labTest: updated }, 'Laboratory test updated');
});

export const createBill = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { patientName, patientEmail, description, category, amount, dueDate } = req.body ?? {};
  if (!patientName || !description || !amount) {
    throw new ApiError(400, 'Patient name, item description, and amount are required.');
  }

  const created = await hmsRepository.createBill({
    patientName: String(patientName).trim(),
    patientEmail: String(patientEmail || 'patient@medicore.test').trim().toLowerCase(),
    items: [
      {
        description: String(description).trim(),
        category: category || 'Consultation',
        amount: Number(amount),
      },
    ],
    dueDate: String(dueDate || '2026-12-25').trim(),
  });

  await hmsRepository.recordAudit({
    action: 'INVOICE_ISSUED',
    module: 'Billing',
    actorName: req.user?.fullName || 'Administrator',
    actorRole: req.user?.role || 'admin',
    targetId: created.invoiceNumber,
    details: `Generated invoice ${created.invoiceNumber} ($${created.totalAmount}) for ${created.patientName}`,
  });

  sendApiResponse(res, 201, { bill: created }, 'Patient invoice created');
});

export const payBill = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { method } = req.body ?? {};
  const paymentMethod = method || 'Card';
  const processedBy = req.user?.fullName || 'Patient Billing Portal';

  const result = await hmsRepository.recordBillPayment(String(id), paymentMethod, processedBy);
  if (!result) {
    throw new ApiError(404, 'Invoice not found.');
  }

  await hmsRepository.recordAudit({
    action: 'PAYMENT_RECORDED',
    module: 'Billing',
    actorName: processedBy,
    actorRole: req.user?.role || 'patient',
    targetId: result.bill.invoiceNumber,
    details: `Recorded ${paymentMethod} payment of $${result.payment.amount} (${result.payment.receiptNumber})`,
  });

  sendApiResponse(res, 200, result, 'Invoice payment recorded');
});
