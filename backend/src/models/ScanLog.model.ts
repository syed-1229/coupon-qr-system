import mongoose, { Document, Schema } from 'mongoose';

export interface IScanLog extends Document {
  couponCode: string;
  campaignId?: mongoose.Types.ObjectId;
  scanTime: Date;
  ipAddress: string;
  deviceInfo: string;
  valid: boolean;
  reason?: string;
  location?: string;
}

const scanLogSchema = new Schema<IScanLog>(
  {
    couponCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    scanTime: { type: Date, default: Date.now, index: true },
    ipAddress: { type: String, required: true },
    deviceInfo: { type: String, default: 'Unknown' },
    valid: { type: Boolean, required: true, index: true },
    reason: { type: String },
    location: { type: String },
  },
  {
    // No updatedAt needed for immutable logs
    timestamps: { createdAt: 'scanTime', updatedAt: false },
  }
);

// TTL index: auto-delete logs older than 1 year
scanLogSchema.index({ scanTime: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

// Fraud detection: find repeated invalid scans
scanLogSchema.index({ ipAddress: 1, valid: 1, scanTime: -1 });
scanLogSchema.index({ couponCode: 1, scanTime: -1 });

export const ScanLog = mongoose.model<IScanLog>('ScanLog', scanLogSchema);
