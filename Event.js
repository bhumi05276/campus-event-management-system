const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Workshop', 'IT Fest', 'Seminar', 'Guest Lecture', 'Hackathon', 'Cultural', 'Sports', 'Other'],
    },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    organizer: { type: String, required: true },
    speaker: { type: String, default: '' },
    department: { type: String, default: 'All Departments' },
    maxParticipants: { type: Number, required: true, min: 1 },
    currentRegistrations: { type: Number, default: 0 },
    image: { type: String, default: '' },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Virtual: available seats
eventSchema.virtual('availableSeats').get(function () {
  return this.maxParticipants - this.currentRegistrations;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
