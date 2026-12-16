import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IStaffDocument extends Document {
  userId?: Types.ObjectId;
  staffCode: string;
  fullName: string;
  email: string;
  roleTitle: 'Pharmacist' | 'Laboratory Technician' | 'Head Nurse' | 'Reception Coordinator' | 'Billing Specialist';
  department: string;
  shift: 'Morning (07:00 - 15:00)' | 'Evening (15:00 - 23:00)' | 'Night (23:00 - 07:00)';
  phone: string;
  status: 'Active' | 'Off Duty';
  createdAt: Date;
  updatedAt: Date;
}

const staffSchema = new Schema<IStaffDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    staffCode: {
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
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    roleTitle: {
      type: String,
      enum: [
        'Pharmacist',
        'Laboratory Technician',
        'Head Nurse',
        'Reception Coordinator',
        'Billing Specialist',
      ],
      required: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    shift: {
      type: String,
      enum: [
        'Morning (07:00 - 15:00)',
        'Evening (15:00 - 23:00)',
        'Night (23:00 - 07:00)',
      ],
      default: 'Morning (07:00 - 15:00)',
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Off Duty'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

export const StaffModel =
  mongoose.models.Staff || mongoose.model<IStaffDocument>('Staff', staffSchema);
