const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    default: 'My Resume'
  },
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    location: String,
    links: [{ label: String, url: String }]
  },
  summary: String,
  skills: [String],
  experience: [{
    jobTitle: String,
    company: String,
    startDate: String,
    endDate: String,
    description: [String],
    location: String
  }],
  education: [{
    school: String,
    degree: String,
    startDate: String,
    endDate: String,
    description: String
  }],
  projects: [{
    name: String,
    description: String,
    link: String,
    technologies: [String]
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: String
  }],
  atsScore: {
    type: Number,
    default: 0
  },
  fileUrl: String,
  isParsed: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
