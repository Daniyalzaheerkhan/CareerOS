const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: String,
    required: true
  },
  position: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Interview', 'Assessment', 'Offer', 'Rejected', 'Wishlist'],
    default: 'Applied'
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  jobLink: String,
  notes: String,
  resumeUsed: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume'
  },
  interviewDate: Date,
  salary: String,
  location: String,
  matchScore: {
    type: Number,
    min: 0,
    max: 100
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
