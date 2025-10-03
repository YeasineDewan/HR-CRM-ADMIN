import mongoose from 'mongoose';

export interface IOrganization {
  name: string;
  subdomain?: string;
  logo?: string;
  settings?: {
    theme?: {
      primaryColor?: string;
      logo?: string;
    };
    features?: {
      mfa?: boolean;
      sso?: boolean;
    };
  };
  plan?: 'free' | 'standard' | 'premium';
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new mongoose.Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    subdomain: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    logo: {
      type: String,
    },
    settings: {
      theme: {
        primaryColor: String,
        logo: String,
      },
      features: {
        mfa: {
          type: Boolean,
          default: true,
        },
        sso: {
          type: Boolean,
          default: false,
        },
      },
    },
    plan: {
      type: String,
      enum: ['free', 'standard', 'premium'],
      default: 'free',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search
organizationSchema.index({ name: 'text', subdomain: 'text' });

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
