import mongoose from 'mongoose';

const handoffSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    // Only set while published. sparse: unique among documents that have a token.
    shareToken: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

export default mongoose.model('Handoff', handoffSchema);
