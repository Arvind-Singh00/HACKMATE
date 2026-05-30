const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Team = require('../models/Team');

// @route   GET api/messages/:teamId
// @desc    Get all messages for a team
// @access  Private (Members only)
router.get('/:teamId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Verify user is member or leader
    if (team.leader.toString() !== req.user.id && !team.members.map(m => m.toString()).includes(req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to view messages for this team' });
    }

    const messages = await Message.find({ teamId: req.params.teamId })
      .populate('sender', ['name'])
      .sort({ createdAt: 1 }); // Oldest to newest
      
    res.json(messages);
  } catch (err) {
    console.error('Get messages error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST api/messages/:teamId
// @desc    Post a new message to a team
// @access  Private (Members only)
router.post('/:teamId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Verify user is member or leader
    if (team.leader.toString() !== req.user.id && !team.members.map(m => m.toString()).includes(req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to send messages in this team' });
    }

    const { text } = req.body;
    if (!text) return res.status(400).json({ msg: 'Message text is required' });

    const message = new Message({
      teamId: req.params.teamId,
      sender: req.user.id,
      text
    });

    await message.save();
    
    // Populate sender name before sending response
    await message.populate('sender', ['name']);
    
    res.json(message);
  } catch (err) {
    console.error('Post message error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
