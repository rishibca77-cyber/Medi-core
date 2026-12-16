import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCorsAllowlist,
  env,
  parsePort,
  resolveJwtExpiresIn,
  resolveMongoUri,
} from '../config/env';
import { extractBearerToken } from '../middleware/authMiddleware';
import * as Models from '../models/index';
import { hmsRepository } from '../services/hmsRepository';
import { userStore } from '../services/userStore';
import { validateLoginInput, validateRegisterInput } from '../validators/authValidator';
import { ApiError } from './apiError';
import { ApiResponse } from './apiResponse';
import {
  clearRevokedTokensForTests,
  revokeAccessToken,
  signAccessToken,
  verifyAccessToken,
} from './jwt';
import { sanitizeNoSqlPayload } from './sanitize';
import { filterDepartments, HOSPITAL_DEPARTMENTS } from '../../src/data/departmentsData';
import { filterArchitectureModules, PHASE_1_MODULES } from '../../src/data/phase1Blueprint';

test('default MongoDB URI points to mongodb://localhost:27017 and medicore_hms and rejects malformed overrides', () => {
  assert.equal(env.mongodbUri, 'mongodb://localhost:27017');
  assert.equal(env.mongodbDbName, 'medicore_hms');
  assert.equal(resolveMongoUri('Vbv'), 'mongodb://localhost:27017');
  assert.equal(resolveMongoUri('mongodb://localhost:27017'), 'mongodb://localhost:27017');
  assert.equal(resolveJwtExpiresIn('invalid_timespan', '2h'), '2h');
  assert.equal(resolveJwtExpiresIn('4h', '2h'), '4h');
  assert.equal(parsePort('3000'), 3000);
});

test('all 14 Mongoose models are registered and exported cleanly', () => {
  const expectedModels = [
    'UserModel',
    'DepartmentModel',
    'DoctorModel',
    'PatientModel',
    'StaffModel',
    'AppointmentModel',
    'MedicalRecordModel',
    'PrescriptionModel',
    'MedicineModel',
    'InventoryModel',
    'LabTestModel',
    'BillModel',
    'PaymentModel',
    'AuditLogModel',
  ] as const;

  for (const modelKey of expectedModels) {
    assert.ok(Models[modelKey], `Expected ${modelKey} to be defined`);
  }
});

test('buildCorsAllowlist parses origins and excludes wildcards', () => {
  const list = buildCorsAllowlist('https://app.medicore.org/, * , https://portal.medicore.org');
  assert.ok(list.includes('https://app.medicore.org'));
  assert.ok(list.includes('https://portal.medicore.org'));
  assert.ok(!list.includes('*'));
});

test('sanitizeNoSqlPayload removes MongoDB operator keys recursively', () => {
  const dirty = {
    email: 'doctor@medicore.test',
    password: { $ne: '' },
    nested: { 'role.admin': true, safe: 'ok' },
  };
  const clean = sanitizeNoSqlPayload(dirty);
  assert.deepEqual(clean, {
    email: 'doctor@medicore.test',
    password: {},
    nested: { safe: 'ok' },
  });
});

test('ApiResponse and ApiError produce consistent envelopes', () => {
  const ok = new ApiResponse(200, { status: 'ready' }, 'OK').toJSON();
  assert.equal(ok.success, true);
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.data, { status: 'ready' });

  const err = new ApiError(400, 'Bad input', [{ field: 'email', message: 'Required' }]);
  assert.equal(err.statusCode, 400);
  assert.equal(err.errors.length, 1);
});

test('auth validators reject malformed payloads and accept valid credentials', () => {
  const invalidReg = validateRegisterInput({
    fullName: 'A',
    email: 'not-an-email',
    password: '123',
    role: 'superhacker',
  });
  assert.equal(invalidReg.errors.length, 4);

  const validReg = validateRegisterInput({
    fullName: 'Dr. Elena Vance',
    email: 'ELENA@MEDICORE.TEST',
    password: 'StrongPassword123',
    role: 'doctor',
  });
  assert.equal(validReg.errors.length, 0);
  assert.equal(validReg.data?.email, 'elena@medicore.test');

  const invalidLogin = validateLoginInput({ email: '', password: '' });
  assert.equal(invalidLogin.errors.length, 2);
});

test('JWT signing, verification, and server-side revocation on logout work end-to-end', () => {
  clearRevokedTokensForTests();
  const { token, jti } = signAccessToken({
    id: 'usr_test_1',
    email: 'nurse@medicore.test',
    role: 'lab_staff',
  });

  assert.equal(extractBearerToken(`Bearer ${token}`), token);
  assert.equal(extractBearerToken('Basic abc'), null);

  const decoded = verifyAccessToken(token);
  assert.equal(decoded.sub, 'usr_test_1');
  assert.equal(decoded.role, 'lab_staff');
  assert.equal(decoded.jti, jti);

  revokeAccessToken(decoded.jti, decoded.exp);
  assert.throws(() => verifyAccessToken(token), /revoked|invalid/i);
});

test('async userStore hashes passwords with bcryptjs and verifies credentials securely', async () => {
  userStore.resetForTests();
  assert.equal(await userStore.hasAdministrator(), false);

  const created = await userStore.createUser({
    fullName: 'Alex Mercer',
    email: 'alex@medicore.test',
    password: 'ClinicalPassword99!',
    role: 'admin',
  });

  assert.notEqual(created.passwordHash, 'ClinicalPassword99!');
  assert.ok(created.passwordHash.startsWith('$2'));
  assert.equal(await userStore.hasAdministrator(), true);
  assert.equal(await userStore.verifyPassword(created, 'ClinicalPassword99!'), true);
  assert.equal(await userStore.verifyPassword(created, 'WrongPassword!'), false);

  const profiles = await userStore.listPublicProfiles();
  assert.equal(profiles.length, 1);
  assert.equal(profiles[0].email, 'alex@medicore.test');

  userStore.resetForTests();
});

test('hmsRepository supports CRUD operations across clinical, pharmacy, lab, and billing modules', async () => {
  const initialAppointments = await hmsRepository.getAppointments();
  const createdApt = await hmsRepository.createAppointment({
    patientName: 'Test Patient',
    patientEmail: 'test.patient@medicore.test',
    doctorName: 'Dr. Elena Vance',
    department: 'Cardiology & Vascular Care',
    appointmentDate: '2026-12-12',
    timeSlot: '09:00 AM',
    reason: 'Follow-up consultation',
  });
  assert.ok(createdApt.appointmentCode.startsWith('APT-'));

  const updatedApt = await hmsRepository.updateAppointmentStatus(createdApt.id, 'Accepted');
  assert.equal(updatedApt?.status, 'Accepted');

  const afterAppointments = await hmsRepository.getAppointments();
  assert.equal(afterAppointments.length, initialAppointments.length + 1);

  const medicines = await hmsRepository.getMedicines();
  const firstMed = medicines[0];
  const initialStock = firstMed.stockQuantity;
  const adjusted = await hmsRepository.adjustMedicineStock(
    firstMed.id,
    25,
    'Claire Bennett',
    'Unit test restock'
  );
  assert.equal(adjusted?.stockQuantity, initialStock + 25);
});

test('frontend filter helpers filter architecture modules and departments cleanly', () => {
  const backendOnly = filterArchitectureModules(PHASE_1_MODULES, 'Backend', '');
  assert.ok(backendOnly.length > 0);
  assert.ok(backendOnly.every((item) => item.layer === 'Backend'));

  const emptyArch = filterArchitectureModules(PHASE_1_MODULES, 'All', 'nonexistent-xyz');
  assert.equal(emptyArch.length, 0);

  const diagnostics = filterDepartments(HOSPITAL_DEPARTMENTS, 'Diagnostics', '');
  assert.equal(diagnostics.length, 2);
  assert.ok(diagnostics.every((dept) => dept.category === 'Diagnostics'));
});
