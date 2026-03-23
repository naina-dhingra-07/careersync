const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: false,
    maxlength: [2000, 'Message cannot exceed 2000 characters'],
    trim: true,
    default: ''
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  attachmentUrl: { type: String },
  attachmentName: { type: String }
}, {
  timestamps: true
});

// Indexes for faster queries
messageSchema.index({ from: 1, to: 1 });
messageSchema.index({ to: 1, read: 1 });
messageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);