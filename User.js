const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    course: { type: String, required: true },
    year: { type: String, required: true, enum: ['1st', '2nd', '3rd', '4th', 'Faculty', 'Other'] },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    isBlocked: { type: Boolean, default: false },
    avatar: { type: String, default: '' },
    aadharNumber: {
      type: String,
      default: '',
      validate: {
        validator: (v) => v === '' || /^\d{12}$/.test(v),
        message: 'Aadhar number must be exactly 12 digits',
      },
    },
    resetOTP: { type: String },
    resetOTPExpiry: { type: Date },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
