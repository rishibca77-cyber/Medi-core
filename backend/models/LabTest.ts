import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ILabTestDocument extends Document {
  testCode: string;
  patientId?: Types.ObjectId;
  doctorId?: Types.ObjectId;
  patientName: string;
  requestedByDoctor: string;
  testName: string;
  category: 'Hematology' | 'Biochemistry' | 'Microbiology' | 'Cardiology Diagnostics' | 'Radiology';
  priority: 'Routine' | 'Urgent' | 'STAT';
  status: 'Requested' | 'Sample Collected' | 'Processing' | 'Completed';
  resultSummary: string;
  referenceRange: string;
  technicianName: string;
  requestedDate: string;
  completedDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

const labTestSchema = new Schema<ILabTestDocument>(
  {
    testCode: {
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
    requestedByDoctor: {
      type: String,
      required: true,
      trim: true,
    },
    testName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Hematology',
        'Biochemistry',
        'Microbiology',
        'Cardiology Diagnostics',
        'Radiology',
      ],
      default: 'Biochemistry',
    },
    priority: {
      type: String,
      enum: ['Routine', 'Urgent', 'STAT'],
      default: 'Routine',
    },
    status: {
      type: String,
      enum: ['Requested', 'Sample Collected', 'Processing', 'Completed'],
      default: 'Requested',
      index: true,
    },
    resultSummary: {
      type: String,
      default: 'Awaiting specimen processing',
    },
    referenceRange: {
      type: String,
      default: 'Standard clinical adult range',
    },
    technicianName: {
      type: String,
      default: 'Unassigned',
    },
    requestedDate: {
      type: String,
      required: true,
    },
    completedDate: {
      type: String,
    },
  },
  { timestamps: true }
);

export const LabTestModel =
  mongoose.models.LabTest || mongoose.model<ILabTestDocument>('LabTest', labTestSchema);
