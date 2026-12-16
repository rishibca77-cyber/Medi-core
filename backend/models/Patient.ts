import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPatientDocument extends Document {
  userId?: Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatientDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    patientCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 130,
    },
    gender: {
      type: String,
      enum: ['Female', 'Male', 'Other'],
      default: 'Female',
    },
    bloodGroup: {
      type: String,
      required: true,
      trim: true,
    },
    allergies: {
      type: [String],
      default: [],
    },
    chronicConditions: {
      type: [String],
      default: [],
    },
    assignedDoctorName: {
      type: String,
      default: 'Dr. Elena Vance',
    },
    status: {
      type: String,
      enum: ['Outpatient', 'Inpatient', 'Discharged'],
      default: 'Outpatient',
    },
  },
  { timestamps: true }
);

export const PatientModel =
  mongoose.models.Patient || mongoose.model<IPatientDocument>('Patient', patientSchema);
