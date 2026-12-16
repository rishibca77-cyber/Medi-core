import { Router } from 'express';
import {
  adjustMedicineStock,
  createAppointment,
  createBill,
  createDepartment,
  createDoctor,
  createLabTest,
  createMedicalRecord,
  createMedicine,
  createPatient,
  createPrescription,
  createStaff,
  dispensePrescription,
  getHmsOverview,
  getPublicDirectory,
  payBill,
  updateAppointmentStatus,
  updateLabTest,
} from '../controllers/hmsController';
import { authenticateJwt } from '../middleware/authMiddleware';

const router = Router();

// Public clinical directory for browsing departments & doctors before or after login
router.get('/directory', getPublicDirectory);

// Protected Hospital Management System endpoints
router.use(authenticateJwt);

router.get('/overview', getHmsOverview);
router.post('/departments', createDepartment);
router.post('/doctors', createDoctor);
router.post('/patients', createPatient);
router.post('/staff', createStaff);

router.post('/appointments', createAppointment);
router.patch('/appointments/:id/status', updateAppointmentStatus);

router.post('/medical-records', createMedicalRecord);

router.post('/prescriptions', createPrescription);
router.patch('/prescriptions/:id/dispense', dispensePrescription);

router.post('/medicines', createMedicine);
router.patch('/medicines/:id/stock', adjustMedicineStock);

router.post('/lab-tests', createLabTest);
router.patch('/lab-tests/:id', updateLabTest);

router.post('/bills', createBill);
router.post('/bills/:id/pay', payBill);

export default router;
