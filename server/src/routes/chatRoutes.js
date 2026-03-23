const express = require('express');
const router = express.Router();
const {
  getConversationList,
  getConversation,
  sendMessage,
  getUnreadCount,
} = require('../controllers/chatController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(protect);

router.get('/', getConversationList);
router.get('/unread', getUnreadCount);
router.get('/:userId', getConversation);
router.post('/:userId', (req, res, next) => {
  upload.single('attachment')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, sendMessage);

module.exports = router;
