import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAppointmentDocument extends Document {
  appointmentCode: string;
  patientId?: Types.ObjectId;
  doctorId?: Types.ObjectId;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  reason: string;
  status: 'Scheduled' | 'Accepted' | 'Completed' | 'Rejected' | 'Cancelled';
  consultationNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointmentDocument>(
  {
    appointmentCode: {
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
    patientEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    doctorName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    appointmentDate: {
      type: String,
      required: true,
      index: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Accepted', 'Completed', 'Rejected', 'Cancelled'],
      default: 'Scheduled',
      index: true,
    },
    consultationNotes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export const AppointmentModel =
  mongoose.models.Appointment ||
  mongoose.model<IAppointmentDocument>('Appointment', appointmentSchema);
