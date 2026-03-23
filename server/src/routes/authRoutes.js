const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  getMe, 
  getTeachers,
  getMyStudents,
  getUnassignedStudents,
  claimUnassignedStudents,
  assignStudent,
  removeStudent,
  getAllUsers,
  deleteUser,
  resetPassword,
} = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.get('/teachers', protect, getTeachers);
router.get('/my-students', protect, authorize('teacher'), getMyStudents);
router.get('/unassigned-students', protect, authorize('teacher'), getUnassignedStudents);
router.post('/claim-students', protect, authorize('teacher'), claimUnassignedStudents);
router.post('/assign-student/:studentId', protect, authorize('teacher'), assignStudent);
router.delete('/students/:studentId', protect, authorize('teacher'), removeStudent);
router.get('/all-users', protect, authorize('teacher'), getAllUsers);
router.delete('/users/:userId', protect, authorize('teacher'), deleteUser);
router.post('/reset-password', protect, authorize('teacher'), resetPassword);

module.exports = router;