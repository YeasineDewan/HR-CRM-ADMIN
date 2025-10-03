import mongoose from 'mongoose';

export interface IEmployee {
  user?: mongoose.Types.ObjectId;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  title: string;
  manager?: mongoose.Types.ObjectId;
  hireDate: Date;
  salary: number;
  phone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

const employeeSchema = new mongoose.Schema<IEmployee>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    hireDate: {
      type: Date,
      required: true,
    },
    salary: {
      type: Number,
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search
employeeSchema.index({ name: 'text', email: 'text', department: 'text', title: 'text' });

export const Employee = mongoose.model<IEmployee>('Employee', employeeSchema);
