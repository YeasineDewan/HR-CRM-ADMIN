import mongoose from 'mongoose';

export interface ITask {
  title: string;
  dueDate: Date;
  status: 'open' | 'done';
  priority: 'low' | 'medium' | 'high';
  owner: mongoose.Types.ObjectId;
  entity?: {
    type: 'contact' | 'lead' | 'deal' | 'employee';
    id: mongoose.Types.ObjectId;
  };
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new mongoose.Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'done'],
      default: 'open',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    entity: {
      type: {
        type: String,
        enum: ['contact', 'lead', 'deal', 'employee'],
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'entity.type',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search
taskSchema.index({ title: 'text' });

export const Task = mongoose.model<ITask>('Task', taskSchema);
