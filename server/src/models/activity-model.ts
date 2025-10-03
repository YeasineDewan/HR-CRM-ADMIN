import mongoose from 'mongoose';

export interface IActivity {
  actor: mongoose.Types.ObjectId;
  action: string;
  entity: {
    type: 'user' | 'employee' | 'contact' | 'lead' | 'deal' | 'task' | 'note' | 'leaveRequest';
    id: mongoose.Types.ObjectId;
  };
  at: Date;
}

const activitySchema = new mongoose.Schema<IActivity>(
  {
    actor: {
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
        enum: ['user', 'employee', 'contact', 'lead', 'deal', 'task', 'note', 'leaveRequest'],
        required: true,
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'entity.type',
        required: true,
      },
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
