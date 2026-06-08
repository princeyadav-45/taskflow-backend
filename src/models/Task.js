const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true, maxlength: 200 },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    done:     { type: Boolean, default: false },
    userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

/* Compound index so per-user queries are fast */
taskSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
