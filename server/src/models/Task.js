import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    handoffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Handoff', required: true, index: true },
    title: { type: String, required: true, trim: true },
    owner: { type: String, default: '', trim: true },
    status: { type: String, enum: ['todo', 'in_progress', 'blocked', 'done'], default: 'todo' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dueDate: { type: Date, default: null },
    nextStep: { type: String, default: '', trim: true },
    blocker: { type: String, default: '', trim: true },
    links: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);
