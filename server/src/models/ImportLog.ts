import mongoose, { Schema, type Document } from "mongoose";

export interface IFailedJob {
  externalId: string;
  reason: string;
  source: string;
}

export interface IImportLog extends Document {
  sourceUrl: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: IFailedJob[];
  duration: number;
  status: "success" | "partial" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

const importLogSchema = new Schema<IImportLog>(
  {
    sourceUrl: { type: String, required: true, index: true },
    totalFetched: { type: Number, required: true },
    totalImported: { type: Number, required: true },
    newJobs: { type: Number, required: true },
    updatedJobs: { type: Number, required: true },
    failedJobs: [
      {
        externalId: String,
        reason: String,
        source: String,
      },
    ],
    duration: { type: Number, required: true },
    status: { type: String, enum: ["success", "partial", "failed"], required: true },
  },
  { timestamps: true }
);

importLogSchema.index({ createdAt: -1 });
importLogSchema.index({ sourceUrl: 1, createdAt: -1 });

export const ImportLog = mongoose.model<IImportLog>("ImportLog", importLogSchema);
