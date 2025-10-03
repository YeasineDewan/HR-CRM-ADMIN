import mongoose from 'mongoose';

export interface IContact {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  owner: mongoose.Types.ObjectId;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const contactSchema = new mongoose.Schema<IContact>(
  {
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
    phone: {
      type: String,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Text index for search
contactSchema.index({ name: 'text', email: 'text', company: 'text', tags: 'text' });

export const Contact = mongoose.model<IContact>('Contact', contactSchema);
