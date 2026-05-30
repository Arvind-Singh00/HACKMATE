const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Notification = require('../models/Notification');

// ─────────────────────────────────────────────────────────────
// @route   GET api/notifications
// @desc    Get all notifications for the authenticated user
// @access  Private
// ─────────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 }) // newest first
      .populate('fromUser', 'name')
      .populate('teamId', 'name');

    res.json(notifications);
  } catch (err) {
    console.error('Get notifications error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   PUT api/notifications/read
// @desc    Mark all notifications as read for the authenticated user
// @access  Private
// ─────────────────────────────────────────────────────────────
router.put('/read', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, read: false },
      { $set: { read: true } }
    );

    res.json({ msg: 'All notifications marked as read' });
  } catch (err) {
    console.error('Mark read error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
