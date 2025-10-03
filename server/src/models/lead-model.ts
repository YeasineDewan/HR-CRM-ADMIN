import mongoose from 'mongoose';

export interface ILead {
  contact: mongoose.Types.ObjectId;
  source: string;
  stage: 'New' | 'Qualified' | 'Proposal' | 'Won' | 'Lost';
  value: number;
  probability: number;
  owner: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new mongoose.Schema<ILead>(
  {
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      required: true,
    },
    source: {
      type: String,
      trim: true,
    },
    stage: {
      type: String,
      enum: ['New', 'Qualified', 'Proposal', 'Won', 'Lost'],
      default: 'New',
    },
    value: {
      type: Number,
      default: 0,
    },
    probability: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Lead = mongoose.model<ILead>('Lead', leadSchema);
