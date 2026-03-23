const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Get conversation between current user and another user
// @route   GET /api/chat/:userId
// @access  Private
exports.getConversation = async (req, res, next) => {
  try {
    const otherId = req.params.userId;
    const messages = await Message.find({
      $or: [
        { from: req.user.id, to: otherId },
        { from: otherId, to: req.user.id },
      ],
    })
      .sort('createdAt')
      .populate('from', 'name role')
      .populate('to', 'name role');

    // Mark incoming messages as read
    await Message.updateMany(
      { from: otherId, to: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message
// @route   POST /api/chat/:userId
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    const toId = req.params.userId;

    if (!content && !req.file) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const recipient = await User.findById(toId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    const message = await Message.create({
      from: req.user.id,
      to: toId,
      content: (content || '').trim(),
      attachmentUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      attachmentName: req.file ? req.file.originalname : undefined,
    });

    const populated = await message.populate([
      { path: 'from', select: 'name role' },
      { path: 'to', select: 'name role' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all conversations (list of people the user has chatted with)
// @route   GET /api/chat
// @access  Private
exports.getConversationList = async (req, res, next) => {
  try {
    // Find all messages involving this user
    const messages = await Message.find({
      $or: [{ from: req.user.id }, { to: req.user.id }],
    })
      .sort('-createdAt')
      .populate('from', 'name role')
      .populate('to', 'name role');

    // Build unique conversation partners
    const seen = new Set();
    const conversations = [];
    for (const msg of messages) {
      const other = msg.from._id.toString() === req.user.id.toString() ? msg.to : msg.from;
      const otherId = other._id.toString();
      if (!seen.has(otherId)) {
        seen.add(otherId);
        const unread = await Message.countDocuments({
          from: other._id,
          to: req.user.id,
          read: false,
        });
        conversations.push({ user: other, lastMessage: msg, unreadCount: unread });
      }
    }

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread message count
// @route   GET /api/chat/unread
// @access  Private
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({ to: req.user.id, read: false });
    res.json({ success: true, count });
  } catch (error) {
    next(error);
  }
};
