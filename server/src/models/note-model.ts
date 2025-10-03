import mongoose from 'mongoose';

export interface INote {
  body: string;
  owner: mongoose.Types.ObjectId;
  entity: {
    type: 'contact' | 'lead' | 'deal' | 'employee';
    id: mongoose.Types.ObjectId;
  };
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new mongoose.Schema<INote>(
  {
    body: {
      type: String,
      required: true,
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
        required: true,
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'entity.type',
        required: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search
noteSchema.index({ body: 'text' });

export const Note = mongoose.model<INote>('Note', noteSchema);
