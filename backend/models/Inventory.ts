import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IInventoryDocument extends Document {
  transactionCode: string;
  medicineId?: Types.ObjectId;
  medicineName: string;
  sku: string;
  movementType: 'Stock In' | 'Dispensed' | 'Adjustment';
  quantityChanged: number;
  resultingStock: number;
  batchNumber: string;
  performedBy: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const inventorySchema = new Schema<IInventoryDocument>(
  {
    transactionCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: 'Medicine',
    },
    medicineName: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      required: true,
      trim: true,
    },
    movementType: {
      type: String,
      enum: ['Stock In', 'Dispensed', 'Adjustment'],
      required: true,
    },
    quantityChanged: {
      type: Number,
      required: true,
    },
    resultingStock: {
      type: Number,
      required: true,
      min: 0,
    },
    batchNumber: {
      type: String,
      required: true,
      trim: true,
    },
    performedBy: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export const InventoryModel =
  mongoose.models.Inventory ||
  mongoose.model<IInventoryDocument>('Inventory', inventorySchema);
