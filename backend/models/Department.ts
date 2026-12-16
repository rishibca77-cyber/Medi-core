import mongoose, { Schema, type Document } from 'mongoose';

export interface IDepartmentDocument extends Document {
  code: string;
  name: string;
  category: 'Clinical Care' | 'Diagnostics' | 'Support Services';
  headDoctorName: string;
  floorLocation: string;
  operatingHours: string;
  summary: string;
  activeBeds: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<IDepartmentDocument>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['Clinical Care', 'Diagnostics', 'Support Services'],
      default: 'Clinical Care',
    },
    headDoctorName: {
      type: String,
      required: true,
      trim: true,
    },
    floorLocation: {
      type: String,
      default: 'Main Wing · Floor 2',
    },
    operatingHours: {
      type: String,
      default: '24/7 Clinical Coverage',
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    activeBeds: {
      type: Number,
      default: 24,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const DepartmentModel =
  mongoose.models.Department ||
  mongoose.model<IDepartmentDocument>('Department', departmentSchema);
