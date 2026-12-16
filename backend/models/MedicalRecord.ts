import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IMedicalRecordDocument extends Document {
  recordCode: string;
  patientId?: Types.ObjectId;
  doctorId?: Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

const medicalRecordSchema = new Schema<IMedicalRecordDocument>(
  {
    recordCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'Patient',
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    doctorName: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },
    symptoms: {
      type: [String],
      default: [],
    },
    vitals: {
      bloodPressure: { type: String, default: '120/80 mmHg' },
      heartRateBpm: { type: Number, default: 72 },
      temperatureC: { type: Number, default: 36.8 },
      spo2Percent: { type: Number, default: 98 },
    },
    clinicalNotes: {
      type: String,
      required: true,
      trim: true,
    },
    followUpDate: {
      type: String,
    },
    visitDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const MedicalRecordModel =
  mongoose.models.MedicalRecord ||
  mongoose.model<IMedicalRecordDocument>('MedicalRecord', medicalRecordSchema);
