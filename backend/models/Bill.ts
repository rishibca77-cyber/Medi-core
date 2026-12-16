import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IBillLineItem {
  description: string;
  category: 'Consultation' | 'Laboratory' | 'Pharmacy' | 'Procedure';
  amount: number;
}

export interface IBillDocument extends Document {
  invoiceNumber: string;
  patientId?: Types.ObjectId;
  patientName: string;
  patientEmail: string;
  items: IBillLineItem[];
  totalAmount: number;
  paidAmount: number;
  paymentStatus: 'Pending' | 'Paid' | 'Partially Paid';
  paymentMethod?: 'Card' | 'Insurance' | 'Bank Transfer' | 'Cash';
  issuedDate: string;
  dueDate: string;
  createdAt: Date;
  updatedAt: Date;
}

const billSchema = new Schema<IBillDocument>(
  {
    invoiceNumber: {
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
    items: [
      {
        description: { type: String, required: true },
        category: {
          type: String,
          enum: ['Consultation', 'Laboratory', 'Pharmacy', 'Procedure'],
          default: 'Consultation',
        },
        amount: { type: Number, required: true, min: 0 },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Partially Paid'],
      default: 'Pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['Card', 'Insurance', 'Bank Transfer', 'Cash'],
    },
    issuedDate: {
      type: String,
      required: true,
    },
    dueDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const BillModel =
  mongoose.models.Bill || mongoose.model<IBillDocument>('Bill', billSchema);
