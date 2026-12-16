import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPrescriptionItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  quantity: number;
}

export interface IPrescriptionDocument extends Document {
  prescriptionCode: string;
  patientId?: Types.ObjectId;
  doctorId?: Types.ObjectId;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  medications: IPrescriptionItem[];
  instructions: string;
  dispenseStatus: 'Pending Pharmacy' | 'Dispensed';
  dispensedBy?: string;
  dispensedAt?: string;
  issuedDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionSchema = new Schema<IPrescriptionDocument>(
  {
    prescriptionCode: {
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
    diagnosis: {
      type: String,
      required: true,
      trim: true,
    },
    medications: [
      {
        medicineName: { type: String, required: true },
        dosage: { type: String, required: true },
        frequency: { type: String, required: true },
        durationDays: { type: Number, required: true, min: 1 },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    instructions: {
      type: String,
      default: 'Take after meals with water.',
    },
    dispenseStatus: {
      type: String,
      enum: ['Pending Pharmacy', 'Dispensed'],
      default: 'Pending Pharmacy',
      index: true,
    },
    dispensedBy: {
      type: String,
    },
    dispensedAt: {
      type: String,
    },
    issuedDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const PrescriptionModel =
  mongoose.models.Prescription ||
  mongoose.model<IPrescriptionDocument>('Prescription', prescriptionSchema);
