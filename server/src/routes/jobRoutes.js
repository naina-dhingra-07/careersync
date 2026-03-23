const express = require('express');
const router = express.Router();
const { 
  getJobs,
  getJobById,
  generateApplicationEmail,
  sendApplicationEmail
} = require('../controllers/jobController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// All job routes are protected
router.use(protect);

router.route('/')
  .get(getJobs);

router.route('/:id')
  .get(getJobById);

router.route('/:id/generate-email')
  .post(generateApplicationEmail);

// Use multer to accept an optional 'resumeFile' attachment
router.route('/:id/send-email')
  .post((req, res, next) => {
    upload.single('resumeFile')(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message });
      next();
    });
  }, sendApplicationEmail);

module.exports = router;
