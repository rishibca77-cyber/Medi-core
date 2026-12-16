import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPaymentDocument extends Document {
  receiptNumber: string;
  billId?: Types.ObjectId;
  invoiceNumber: string;
  patientName: string;
  amount: number;
  method: 'Card' | 'Insurance' | 'Bank Transfer' | 'Cash';
  processedBy: string;
  paidAt: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPaymentDocument>(
  {
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    billId: {
      type: Schema.Types.ObjectId,
      ref: 'Bill',
    },
    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    method: {
      type: String,
      enum: ['Card', 'Insurance', 'Bank Transfer', 'Cash'],
      required: true,
    },
    processedBy: {
      type: String,
      required: true,
    },
    paidAt: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const PaymentModel =
  mongoose.models.Payment || mongoose.model<IPaymentDocument>('Payment', paymentSchema);
