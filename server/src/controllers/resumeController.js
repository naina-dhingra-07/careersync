const Resume = require('../models/Resume');
const AIService = require('../services/aiService');
const fs = require('fs');
const path = require('path');
// Note: We use pdf-parse to extract text, typically requires 'pdf-parse' package.
// If it's not installed, we fallback or instruct the user.
let pdfParse;
try {
  pdfParse = require('pdf-parse');
} catch (e) {
  pdfParse = null;
}

// @desc    Upload & Analyze Resume
// @route   POST /api/resumes/upload
// @access  Private (Student)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF or DOCX file' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    let extractedText = '';

    // Extract text from PDF
    if (req.file.mimetype === 'application/pdf' && pdfParse) {
      const dataBuffer = fs.readFileSync(req.file.path);
      const data = await pdfParse(dataBuffer);
      extractedText = data.text;
    } else {
      // Fallback or DOCX support (stubbed for simplicity)
      extractedText = "Sample Fallback Text for analysis since PDF parsing module might be missing or it's a DOCX.";
    }

    // Call AI Service for ATS analysis
    const aiAnalysis = await AIService.analyzeResume(extractedText);

    // Save initial resume reference
    const resume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      fileUrl: fileUrl,
      fileSize: req.file.size,
      analysisResult: aiAnalysis,
      resumeData: {
        personalInfo: {},
        education: [],
        experience: [],
        skills: [],
        projects: []
      }
    });

    res.status(201).json({ success: true, data: resume });
  } catch (error) {
    // Clean up uploaded file from disk if something went wrong after saving
    if (req.file && req.file.path) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (unlinkErr) {
        console.error('Failed to clean up uploaded file:', unlinkErr);
      }
    }
    next(error);
  }
};

// @desc    Save/Update Resume Builder Data
// @route   PUT /api/resumes/:id
// @access  Private (Student)
exports.saveResume = async (req, res, next) => {
  try {
    const { resumeData, template } = req.body;

    let resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    resume.resumeData = resumeData || resume.resumeData;
    resume.template = template || resume.template;

    resume = await resume.save();

    res.json({ success: true, data: resume });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's resumes
// @route   GET /api/resumes
// @access  Private
exports.getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort('-createdAt');
    res.json({ success: true, count: resumes.length, data: resumes });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a resume
// @route   DELETE /api/resumes/:id
// @access  Private
exports.deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Optionally remove file from disk
    if (resume.fileUrl) {
      const filePath = path.join(__dirname, '../../', resume.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await resume.deleteOne();

    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's latest resume
// @route   GET /api/resumes/latest
// @access  Private
exports.getLatestResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ userId: req.user.id }).sort('-createdAt');
    res.json({ success: true, data: resume || null });
  } catch (error) {
    next(error);
  }
};
