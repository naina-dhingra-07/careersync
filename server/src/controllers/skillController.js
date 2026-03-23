const Skill = require('../models/Skill');
const AIService = require('../services/aiService');

// @desc    Analyze skill gap
// @route   POST /api/skills/analyze
// @access  Private (Student)
exports.analyzeSkillGap = async (req, res, next) => {
  try {
    const { careerGoal, currentSkills } = req.body;

    if (!careerGoal || !currentSkills || !Array.isArray(currentSkills)) {
      return res.status(400).json({ message: 'Please provide career goal and an array of current skills' });
    }

    // Check if there is a recent analysis for this user and career goal
    const existingSkill = await Skill.findOne({ userId: req.user.id, careerGoal });
    
    // If analyzed less than 24 hours ago, and skills are relatively same, we could use cached
    // For simplicity, we'll re-analyze or just use the cache if within 24 hours
    if (existingSkill) {
      const hoursSinceAnalysis = (Date.now() - new Date(existingSkill.lastAnalyzed).getTime()) / (1000 * 60 * 60);
      
      // Basic check: if skills match and < 24h old, return cached (use spread to avoid mutating originals)
      const skillsMatch = JSON.stringify([...existingSkill.currentSkills].sort()) === JSON.stringify([...currentSkills].sort());
      
      if (hoursSinceAnalysis < 24 && skillsMatch) {
        return res.json({ success: true, fromCache: true, data: existingSkill });
      }
    }

    // Call AI Service
    const aiAnalysis = await AIService.analyzeSkillGap(currentSkills, careerGoal);

    // Save to database
    let skillRecord;
    if (existingSkill) {
      existingSkill.currentSkills = currentSkills;
      existingSkill.skillGapAnalysis = {
        missingSkills: aiAnalysis.missingSkills || [],
        recommendedCourses: aiAnalysis.recommendedCourses || [],
        recommendedProjects: aiAnalysis.recommendedProjects || []
      };
      existingSkill.skillScore = aiAnalysis.skillScore || 0;
      existingSkill.lastAnalyzed = Date.now();
      // Keep previously completed skills, but we can refine logic later
      skillRecord = await existingSkill.save();
    } else {
      skillRecord = await Skill.create({
        userId: req.user.id,
        careerGoal,
        currentSkills,
        skillGapAnalysis: {
          missingSkills: aiAnalysis.missingSkills || [],
          recommendedCourses: aiAnalysis.recommendedCourses || [],
          recommendedProjects: aiAnalysis.recommendedProjects || []
        },
        skillScore: aiAnalysis.skillScore || 0,
        completedSkills: []
      });
    }

    res.status(200).json({ success: true, fromCache: false, data: skillRecord });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skills for current user
// @route   GET /api/skills/me
// @access  Private
exports.getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ userId: req.user.id }).sort('-lastAnalyzed');
    res.json({ success: true, count: skills.length, data: skills });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user skills
// @route   GET /api/skills/:userId
// @access  Private (Teacher or self)
exports.getUserSkills = async (req, res, next) => {
  try {
    // Check authorization: Must be the user themselves, or their assigned teacher
    if (req.user.id !== req.params.userId && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Not authorized to view these skills' });
    }
    
    const skills = await Skill.find({ userId: req.params.userId }).sort('-lastAnalyzed');
    res.json({ success: true, count: skills.length, data: skills });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark skill as complete
// @route   PUT /api/skills/:skillId/complete
// @access  Private (Student only)
exports.markSkillComplete = async (req, res, next) => {
  try {
    const { skillName } = req.body;
    
    if (!skillName) {
      return res.status(400).json({ message: 'Please provide the skillName to mark as complete' });
    }

    const skill = await Skill.findOne({ _id: req.params.skillId, userId: req.user.id });

    if (!skill) {
      return res.status(404).json({ message: 'Skill analysis not found' });
    }

    // Add to completed skills if not already there
    if (!skill.completedSkills.includes(skillName)) {
      skill.completedSkills.push(skillName);
      
      // Recalculate score simply by adding +5 per completed skill (up to 100) or recalculating proportion
      // In a real app, you might do deeper logic. Let's add 5 points per skill completed for motivation.
      let newScore = skill.skillScore + 5;
      if (newScore > 100) newScore = 100;
      
      skill.skillScore = newScore;
      
      // Optionally remove from missing skills
      if (skill.skillGapAnalysis && skill.skillGapAnalysis.missingSkills) {
        skill.skillGapAnalysis.missingSkills = skill.skillGapAnalysis.missingSkills.filter(
          s => s.name.toLowerCase() !== skillName.toLowerCase()
        );
      }
      
      await skill.save();
    }

    res.json({ success: true, data: skill });
  } catch (error) {
    next(error);
  }
};
