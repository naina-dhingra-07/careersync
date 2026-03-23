const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Set cookie with token
const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const role = req.body.role || 'student';

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Auto-assign teacher using round-robin load balancing
    let assignedTeacher = null;
    if (role === 'student') {
      const teachers = await User.find({ role: 'teacher', isActive: true });
      if (teachers.length > 0) {
        // Count how many students each teacher already has, pick the one with fewest
        const counts = await Promise.all(
          teachers.map((t) => User.countDocuments({ role: 'student', assignedTeacher: t._id }))
        );
        const minIdx = counts.indexOf(Math.min(...counts));
        assignedTeacher = teachers[minIdx]._id;
      }
    }

    const user = await User.create({ name, email, password, role, assignedTeacher });
    const token = generateToken(user._id);
    setTokenCookie(res, token);

    // Fetch without password field to avoid accidental leaks
    const userToReturn = await User.findById(user._id).select('-password');
    res.status(201).json({ success: true, user: userToReturn });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login efficiently without triggering full pre-save hooks
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    // Generate token
    const token = generateToken(user._id);
    
    // Set cookie
    setTokenCookie(res, token);

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully' });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all teachers
// @route   GET /api/auth/teachers
// @access  Public
exports.getTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher', isActive: true }).select('name email');
    res.json({ success: true, teachers });
  } catch (error) {
    next(error);
  }
};

// @desc    Get students assigned to the current teacher
// @route   GET /api/auth/my-students
// @access  Private (Teacher)
exports.getMyStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student', assignedTeacher: req.user.id, isActive: true })
      .select('name email createdAt lastLogin');
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    next(error);
  }
};

// @desc    Get students with no assigned teacher (or orphaned teacher reference)
// @route   GET /api/auth/unassigned-students
// @access  Private (Teacher)
exports.getUnassignedStudents = async (req, res, next) => {
  try {
    // Get all active teachers' IDs
    const activeTeacherIds = await User.find({ role: 'teacher', isActive: true }).distinct('_id');

    // A student is "available" if:
    // 1. assignedTeacher is null/missing, OR
    // 2. assignedTeacher points to a teacher that no longer exists (orphaned)
    const students = await User.find({
      role: 'student',
      isActive: true,
      $or: [
        { assignedTeacher: null },
        { assignedTeacher: { $exists: false } },
        { assignedTeacher: { $nin: activeTeacherIds } },
      ],
    }).select('name email createdAt lastLogin assignedTeacher');

    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    next(error);
  }
};

// @desc    Claim all unassigned students (assign them to the current teacher)
// @route   POST /api/auth/claim-students
// @access  Private (Teacher)
exports.claimUnassignedStudents = async (req, res, next) => {
  try {
    const activeTeacherIds = await User.find({ role: 'teacher', isActive: true }).distinct('_id');

    const result = await User.updateMany(
      {
        role: 'student',
        isActive: true,
        $or: [
          { assignedTeacher: null },
          { assignedTeacher: { $exists: false } },
          { assignedTeacher: { $nin: activeTeacherIds } },
        ],
      },
      { assignedTeacher: req.user.id }
    );
    res.json({ success: true, claimed: result.modifiedCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a specific student to the current teacher
// @route   POST /api/auth/assign-student/:studentId
// @access  Private (Teacher)
exports.assignStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    // Use findByIdAndUpdate to avoid triggering the password pre-save hook
    const updated = await User.findByIdAndUpdate(
      req.params.studentId,
      { assignedTeacher: req.user.id },
      { new: true }
    ).select('-password');
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove (soft-delete) a student from the teacher's roster
// @route   DELETE /api/auth/students/:studentId
// @access  Private (Teacher)
exports.removeStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.studentId, role: 'student', assignedTeacher: req.user.id });
    if (!student) {
      return res.status(404).json({ message: 'Student not found in your roster' });
    }
    // Soft-delete: deactivate and unassign teacher
    await User.findByIdAndUpdate(req.params.studentId, { isActive: false, assignedTeacher: null });
    res.json({ success: true, message: 'Student removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    List ALL users (admin/debug use)
// @route   GET /api/auth/all-users
// @access  Private (Teacher)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('name email role assignedTeacher createdAt isActive');
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset a user's password (admin/debug use)
// @route   POST /api/auth/reset-password
// @access  Private (Teacher)
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      return res.status(400).json({ message: 'email and newPassword are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    // Only allow resetting student passwords
    if (user.role !== 'student') {
      return res.status(403).json({ message: 'Can only reset passwords for student accounts' });
    }

    // Set password directly — pre-save hook will hash it once
    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: `Password reset for ${user.name}` });
  } catch (error) {
    next(error);
  }
};
exports.deleteUser = async (req, res, next) => {
  try {
    // Prevent self-deletion
    if (req.params.userId === req.user.id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });
    // Prevent teachers from deleting other teachers
    if (target.role === 'teacher') {
      return res.status(403).json({ message: 'Cannot delete another teacher account' });
    }
    await User.findByIdAndDelete(req.params.userId);
    res.json({ success: true, message: `User "${target.name}" deleted` });
  } catch (error) {
    next(error);
  }
};
