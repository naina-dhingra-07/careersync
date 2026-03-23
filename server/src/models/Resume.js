const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: Number,
  analysisResult: {
    strengthScore: Number,
    missingSections: [String],
    suggestions: [String],
    keywordsFound: [String],
    keywordsMissing: [String],
    atsCompatibility: {
      type: Number,
      min: 0,
      max: 100
    }
  },
  resumeData: {
    personalInfo: {
      name: String,
      email: String,
      phone: String,
      location: String,
      summary: String
    },
    education: [{
      degree: String,
      institution: String,
      year: String,
      description: String
    }],
    experience: [{
      title: String,
      company: String,
      startDate: String,
      endDate: String,
      description: String
    }],
    skills: [String],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      link: String
    }]
  },
  template: {
    type: String,
    enum: ['modern', 'professional', 'creative'],
    default: 'modern'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

resumeSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);