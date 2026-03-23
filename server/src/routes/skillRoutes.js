const express = require('express');
const router = express.Router();
const { 
  analyzeSkillGap, 
  getMySkills, 
  getUserSkills, 
  markSkillComplete 
} = require('../controllers/skillController');
const { protect, authorize } = require('../middlewares/auth');

// Protected paths
router.use(protect);

// My skills
router.route('/me').get(getMySkills);

// Analyze (Students only)
router.route('/analyze').post(authorize('student'), analyzeSkillGap);

// Mark complete (Students only)
router.route('/:skillId/complete').put(authorize('student'), markSkillComplete);

// Get specific user skills (Handled in controller for teacher or self authorization)
router.route('/:userId').get(getUserSkills);

module.exports = router;
