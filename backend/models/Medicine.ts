import mongoose, { Schema, type Document } from 'mongoose';

export interface IMedicineDocument extends Document {
  sku: string;
  name: string;
  genericName: string;
  category: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  batchNumber: string;
  expiryDate: string;
  manufacturer: string;
  createdAt: Date;
  updatedAt: Date;
}

const medicineSchema = new Schema<IMedicineDocument>(
  {
    sku: {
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
    genericName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    reorderLevel: {
      type: Number,
      required: true,
      min: 0,
      default: 40,
    },
    batchNumber: {
      type: String,
      required: true,
      trim: true,
    },
    expiryDate: {
      type: String,
      required: true,
      index: true,
    },
    manufacturer: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export const MedicineModel =
  mongoose.models.Medicine || mongoose.model<IMedicineDocument>('Medicine', medicineSchema);
