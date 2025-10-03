import mongoose from 'mongoose';

export interface IAuditLog {
  user: mongoose.Types.ObjectId;
  action: string;
  entity: {
    type: string;
    id: mongoose.Types.ObjectId;
  };
  details?: Record<string, any>;
  ip?: string;
  userAgent?: string;
  organization?: mongoose.Types.ObjectId;
  timestamp: Date;
}

const auditLogSchema = new mongoose.Schema<IAuditLog>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    entity: {
      type: {
        type: String,
        required: true,
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'entity.type',
      },
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    ip: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Indexes
auditLogSchema.index({ user: 1 });
auditLogSchema.index({ 'entity.type': 1, 'entity.id': 1 });
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ organization: 1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
