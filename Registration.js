const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    status: {
      type: String,
      enum: ['registered', 'approved', 'rejected', 'attended'],
      default: 'registered',
    },
    qrCode: { type: String, default: '' }, // base64 QR image
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent double registration
registrationSchema.index({ student: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
