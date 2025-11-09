import mongoose, { Schema, type Document } from "mongoose";

export interface IJob extends Document {
  title: string;
  description: string;
  company: string;
  location: string;
  jobType: string;
  category: string;
  salary?: string;
  jobUrl: string;
  source: string;
  externalId: string;
  publishedDate: Date;
  deadlineDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  importLogId?: mongoose.Types.ObjectId;
}

const jobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, index: true },
    description: { type: String, required: true },
    company: { type: String, required: true, index: true },
    location: { type: String, required: true },
    jobType: { type: String },
    category: { type: String, index: true },
    salary: { type: String },
    jobUrl: { type: String, required: true, unique: true },
    source: { type: String, required: true, index: true },
    externalId: { type: String, required: true },
    publishedDate: { type: Date, required: true },
    deadlineDate: { type: Date },
    importLogId: { type: Schema.Types.ObjectId, ref: "ImportLog" },
  },
  { timestamps: true }
);

jobSchema.index({ externalId: 1, source: 1 }, { unique: true });

export const Job = mongoose.model<IJob>("Job", jobSchema);
