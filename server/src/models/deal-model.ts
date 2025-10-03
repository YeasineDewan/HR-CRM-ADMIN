import mongoose from 'mongoose';

export interface IDeal {
  title: string;
  contact?: mongoose.Types.ObjectId;
  lead?: mongoose.Types.ObjectId;
  stage: 'Prospect' | 'Negotiation' | 'Won' | 'Lost';
  amount: number;
  closeDate: Date;
  owner: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const dealSchema = new mongoose.Schema<IDeal>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
    },
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
    },
    stage: {
      type: String,
      enum: ['Prospect', 'Negotiation', 'Won', 'Lost'],
      default: 'Prospect',
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    closeDate: {
      type: Date,
      required: true,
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

// Text index for search
dealSchema.index({ title: 'text' });

export const Deal = mongoose.model<IDeal>('Deal', dealSchema);
