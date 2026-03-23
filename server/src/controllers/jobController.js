const path = require('path');
const Job = require('../models/Job');
const AIService = require('../services/aiService');
const Resume = require('../models/Resume');
const EmailService = require('../services/emailService');

// @desc    Get all jobs (with optional filtering by category)
// @route   GET /api/jobs
// @access  Public or Private (depending on your choice, we use Private for authenticated students)
exports.getJobs = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    
    let query = {};
    if (category) {
      // Fuzzy or exact matching based on string
      query.careerCategory = { $regex: category, $options: 'i' };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(query).sort('-createdAt');

    res.json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Private
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate tailored application email with AI
// @route   POST /api/jobs/:id/generate-email
// @access  Private
exports.generateApplicationEmail = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Attempt to find the user's latest resume to provide context
    const latestResume = await Resume.findOne({ userId: req.user.id }).sort('-createdAt');
    
    // Fallback context if no resume exists (forces AI to generic template)
    let resumeContextForAI = 'No specific resume details provided. Provide a generic, highly professional application email template.';
    if (latestResume && latestResume.resumeData) {
      // Stringify the useful parts of the resume for the AI
      resumeContextForAI = `
        Name: ${latestResume.resumeData.personalInfo?.name || 'Applicant'}
        Summary: ${latestResume.resumeData.personalInfo?.summary || ''}
        Skills: ${(latestResume.resumeData.skills || []).join(', ')}
        Recent Experience: ${latestResume.resumeData.experience?.[0]?.title || ''} at ${latestResume.resumeData.experience?.[0]?.company || ''}
      `;
    }

    // Call the AI Service
    const emailDraft = await AIService.generateApplicationEmail(job, resumeContextForAI);

    res.json({
      success: true,
      data: emailDraft
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Send application email with optional resume attachment
// @route   POST /api/jobs/:id/send-email
// @access  Private
exports.sendApplicationEmail = async (req, res, next) => {
  try {
    const { recipientEmail, emailBody } = req.body;

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Use provided email or fall back to the job's company email
    const toEmail = (recipientEmail || '').trim() || job.companyEmail;
    if (!toEmail) {
      return res.status(400).json({ message: 'No recipient email address available. Please provide one.' });
    }

    if (!emailBody || !emailBody.trim()) {
      return res.status(400).json({ message: 'Email body cannot be empty' });
    }

    const subject = `Application for ${job.title} at ${job.company}`;

    // If the user uploaded a PDF from the modal, use that; otherwise no attachment
    let attachmentPath = null;
    let attachmentName = null;
    if (req.file) {
      attachmentPath = req.file.path;
      attachmentName = req.file.originalname || 'resume.pdf';
    }

    await EmailService.sendApplicationEmail(toEmail, subject, emailBody, attachmentPath, attachmentName);

    res.status(200).json({
      success: true,
      sentTo: toEmail,
      resumeAttached: !!attachmentPath,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
