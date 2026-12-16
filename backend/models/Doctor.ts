import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IDoctorDocument extends Document {
  userId?: Types.ObjectId;
  fullName: string;
  email: string;
  specialization: string;
  department: string;
  licenseNumber: string;
  experienceYears: number;
  consultationFee: number;
  availableDays: string[];
  availabilityStatus: 'Available' | 'In Consultation' | 'On Leave';
  createdAt: Date;
  updatedAt: Date;
}

const doctorSchema = new Schema<IDoctorDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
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
    specialization: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      default: 5,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
      default: 150,
    },
    availableDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'In Consultation', 'On Leave'],
      default: 'Available',
    },
  },
  { timestamps: true }
);

export const DoctorModel =
  mongoose.models.Doctor || mongoose.model<IDoctorDocument>('Doctor', doctorSchema);
