const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  careerGoal: {
    type: String,
    required: [true, 'Career goal is required'],
    trim: true
  },
  currentSkills: [{
    type: String,
    trim: true
  }],
  skillGapAnalysis: {
    missingSkills: [{
      name: String,
      priority: { type: String, enum: ['high', 'medium', 'low'] }
    }],
    recommendedCourses: [{
      name: String,
      url: String,
      platform: String
    }],
    recommendedProjects: [{
      name: String,
      description: String,
      skillsToLearn: [String]
    }]
  },
  skillScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  completedSkills: [{
    type: String,
    trim: true
  }],
  lastAnalyzed: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
skillSchema.index({ userId: 1, careerGoal: 1 });

module.exports = mongoose.model('Skill', skillSchema);