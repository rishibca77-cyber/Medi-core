import mongoose, { Schema, type Document } from 'mongoose';
import type { UserRole } from '../validators/authValidator';

export interface IUserDocument extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  phone?: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUserDocument>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'doctor', 'patient', 'pharmacist', 'lab_staff'],
      default: 'patient',
      index: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'General Medicine',
    },
    phone: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const UserModel =
  mongoose.models.User || mongoose.model<IUserDocument>('User', userSchema);
