const express = require('express');
const router = express.Router();
const { 
  uploadResume, 
  saveResume, 
  getResumes, 
  deleteResume,
  getLatestResume
} = require('../controllers/resumeController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(protect);

// Upload and analyze (Student only)
router.route('/upload').post(authorize('student'), upload.single('resume'), uploadResume);

// CRUD operations
router.route('/')
  .get(getResumes);

// Must be before /:id to avoid Express matching "latest" as an ID
router.route('/latest').get(getLatestResume);

router.route('/:id')
  .put(authorize('student'), saveResume)
  .delete(authorize('student'), deleteResume);

module.exports = router;
