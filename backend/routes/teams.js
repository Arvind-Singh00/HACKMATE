const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Team = require('../models/Team');
const User = require('../models/User');
const Notification = require('../models/Notification');

// ─────────────────────────────────────────────────────────────
// @route   POST api/teams
// @desc    Create a new team
// @access  Private
// ─────────────────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
  const { name, description, hackathonId, requiredSkills, maxSize } = req.body;

  try {
    // Check if the user is already part of a team for this hackathon
    const existingTeam = await Team.findOne({
      hackathonId,
      members: req.user.id
    });

    if (existingTeam) {
      return res.status(400).json({ msg: 'You are already in a team for this hackathon' });
    }
    const team = new Team({
      name,
      description,
      hackathonId,
      leader: req.user.id,
      members: [req.user.id], // leader is automatically a member
      requiredSkills,
      maxSize
    });

    await team.save();
    res.json(team);
  } catch (err) {
    console.error('Create team error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   GET api/teams
// @desc    Get all open/forming teams
// @access  Public
// ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const filter = { status: 'Forming' };
    if (req.query.hackathonId) {
      filter.hackathonId = req.query.hackathonId;
    }

    const teams = await Team.find(filter)
      .populate('leader', ['name', 'skills'])
      .populate('members', ['name']);
    res.json(teams);
  } catch (err) {
    console.error('Get teams error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   GET api/teams/mine
// @desc    Get teams where user is leader OR member
// @access  Private
// ─────────────────────────────────────────────────────────────
router.get('/mine', auth, async (req, res) => {
  try {
    const teams = await Team.find({
      $or: [
        { leader: req.user.id },
        { members: req.user.id }
      ]
    })
      .populate('leader', ['name', 'skills', 'role'])
      .populate('members', ['name', 'skills', 'role'])
      .populate('joinRequests.user', ['name', 'skills', 'role'])
      .populate('invites.user', ['name', 'skills', 'role']);

    res.json(teams);
  } catch (err) {
    console.error('Get my teams error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   GET api/teams/:id
// @desc    Get a single team by ID
// @access  Public
// ─────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('leader', ['name', 'skills', 'role'])
      .populate('members', ['name', 'skills', 'role'])
      .populate('joinRequests.user', ['name', 'skills', 'role'])
      .populate('invites.user', ['name', 'skills', 'role'])
      .populate('hackathonId');
    if (!team) return res.status(404).json({ msg: 'Team not found' });
    res.json(team);
  } catch (err) {
    console.error('Get team error:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Team not found' });
    }
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   PUT api/teams/:id
// @desc    Update team details (name, description, requiredSkills)
// @access  Private — leader only
// ─────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Only the leader can edit team details
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Only the team leader can update team details' });
    }

    const { name, description, requiredSkills } = req.body;
    if (name !== undefined) team.name = name;
    if (description !== undefined) team.description = description;
    if (requiredSkills !== undefined) team.requiredSkills = requiredSkills;

    await team.save();
    res.json(team);
  } catch (err) {
    console.error('Update team error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   POST api/teams/:id/join
// @desc    Directly join a team (original route kept for backward compat)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.post('/:id/join', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    if (team.members.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Already a member' });
    }

    if (team.members.length >= team.maxSize) {
      return res.status(400).json({ msg: 'Team is full' });
    }

    team.members.push(req.user.id);
    // Auto-update status when team reaches capacity
    if (team.members.length === team.maxSize) {
      team.status = 'Full';
    }

    await team.save();
    res.json(team);
  } catch (err) {
    console.error('Join team error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   POST api/teams/:id/invite/:userId
// @desc    Leader invites a user to join the team
// @access  Private — leader only
// ─────────────────────────────────────────────────────────────
router.post('/:id/invite/:userId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Only leader can send invites
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Only the team leader can send invites' });
    }

    const targetUserId = req.params.userId;

    // Verify target user exists
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) return res.status(404).json({ msg: 'User not found' });

    // Check if target is already a member
    if (team.members.map(m => m.toString()).includes(targetUserId)) {
      return res.status(400).json({ msg: 'User is already a member' });
    }

    // Check for duplicate pending invite
    const existingInvite = team.invites.find(
      inv => inv.user.toString() === targetUserId && inv.status === 'pending'
    );
    if (existingInvite) {
      return res.status(400).json({ msg: 'Invite already pending for this user' });
    }

    // Add invite to team document
    team.invites.push({ user: targetUserId });
    await team.save();

    // Create a notification for the invited user
    const leader = await User.findById(req.user.id).select('name');
    await Notification.create({
      recipient: targetUserId,
      type: 'invite',
      message: `${leader.name} invited you to join team "${team.name}"`,
      fromUser: req.user.id,
      teamId: team._id
    });

    // Emit real-time event if socket.io is available on the app
    const io = req.app.get('io');
    if (io) {
      io.emit('invite:sent', { teamId: team._id, userId: targetUserId });
    }

    res.json(team);
  } catch (err) {
    console.error('Invite error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   PUT api/teams/:id/respond
// @desc    Accept or reject an invite
// @access  Private — invited user only
// ─────────────────────────────────────────────────────────────
router.put('/:id/respond', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ msg: 'Status must be "accepted" or "rejected"' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Find the specific invite by the requesting user
    const invite = team.invites.find(inv => inv.user.toString() === req.user.id && inv.status === 'pending');
    if (!invite) return res.status(404).json({ msg: 'Invite not found or already processed' });

    invite.status = status;

    // If accepted, add user to members and check capacity
    if (status === 'accepted') {
      if (team.members.length >= team.maxSize) {
        return res.status(400).json({ msg: 'Team is already full' });
      }
      team.members.push(req.user.id);
      if (team.members.length === team.maxSize) {
        team.status = 'Full';
      }
    }

    await team.save();

    // Delete the original invite notification
    await Notification.deleteOne({
      recipient: req.user.id,
      type: 'invite',
      teamId: team._id
    });

    // Notify the team leader about the response
    const responder = await User.findById(req.user.id).select('name');
    await Notification.create({
      recipient: team.leader,
      type: status,
      message: `${responder.name} ${status} your invite to join "${team.name}"`,
      fromUser: req.user.id,
      teamId: team._id
    });

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      const event = status === 'accepted' ? 'invite:accepted' : 'invite:rejected';
      io.emit(event, { teamId: team._id, userId: req.user.id });
    }

    res.json(team);
  } catch (err) {
    console.error('Invite response error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   POST api/teams/:id/request-join
// @desc    User requests to join a team (leader must approve)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.post('/:id/request-join', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Already a member?
    if (team.members.map(m => m.toString()).includes(req.user.id)) {
      return res.status(400).json({ msg: 'Already a member' });
    }

    // Check for duplicate pending request
    const existingRequest = team.joinRequests.find(
      jr => jr.user.toString() === req.user.id && jr.status === 'pending'
    );
    if (existingRequest) {
      return res.status(400).json({ msg: 'Join request already pending' });
    }

    if (team.members.length >= team.maxSize) {
      return res.status(400).json({ msg: 'Team is already full' });
    }

    const { message } = req.body || {};

    team.joinRequests.push({ user: req.user.id, message: message || '' });
    await team.save();

    // Notify the team leader
    const requester = await User.findById(req.user.id).select('name');
    let notificationMsg = `${requester.name} requested to join your team "${team.name}"`;
    if (message) {
      notificationMsg += `\nMessage: "${message.length > 50 ? message.substring(0, 50) + '...' : message}"`;
    }
    await Notification.create({
      recipient: team.leader,
      type: 'join_request',
      message: notificationMsg,
      fromUser: req.user.id,
      teamId: team._id
    });

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.emit('join:requested', { teamId: team._id, userId: req.user.id });
    }

    res.json(team);
  } catch (err) {
    console.error('Join request error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   DELETE api/teams/:id/members/:userId
// @desc    Kick a member from the team
// @access  Private — leader only
// ─────────────────────────────────────────────────────────────
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Only leader can kick members
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Only the team leader can remove members' });
    }

    const targetUserId = req.params.userId;

    // Can't kick yourself (the leader)
    if (targetUserId === req.user.id) {
      return res.status(400).json({ msg: 'Leader cannot remove themselves' });
    }

    // Check the user is actually a member
    const memberIndex = team.members.findIndex(m => m.toString() === targetUserId);
    if (memberIndex === -1) {
      return res.status(400).json({ msg: 'User is not a member of this team' });
    }

    // Remove from members array
    team.members.splice(memberIndex, 1);

    // Revert status to Forming if it was Full
    if (team.status === 'Full') {
      team.status = 'Forming';
    }

    await team.save();

    // Notify the kicked member
    const leader = await User.findById(req.user.id).select('name');
    await Notification.create({
      recipient: targetUserId,
      type: 'rejected',
      message: `You were removed from team "${team.name}" by ${leader.name}`,
      fromUser: req.user.id,
      teamId: team._id
    });

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      io.emit('member:left', { teamId: team._id, userId: targetUserId });
    }

    res.json(team);
  } catch (err) {
    console.error('Remove member error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   PUT api/teams/:id/join-requests/:userId/respond
// @desc    Leader accepts or rejects a join request
// @access  Private — leader only
// ─────────────────────────────────────────────────────────────
router.put('/:id/join-requests/:userId/respond', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ msg: 'Status must be "accepted" or "rejected"' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Only leader can respond to requests
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Only the team leader can respond to join requests' });
    }

    const targetUserId = req.params.userId;

    // Find the specific request
    const request = team.joinRequests.find(req => req.user.toString() === targetUserId && req.status === 'pending');
    if (!request) return res.status(404).json({ msg: 'Join request not found or already processed' });

    request.status = status;

    // If accepted, add user to members and check capacity
    if (status === 'accepted') {
      if (team.members.length >= team.maxSize) {
        return res.status(400).json({ msg: 'Team is already full' });
      }
      team.members.push(targetUserId);
      if (team.members.length === team.maxSize) {
        team.status = 'Full';
      }
    }

    await team.save();

    // Delete the original join request notification for the leader
    await Notification.deleteOne({
      recipient: req.user.id,
      type: 'join_request',
      teamId: team._id,
      fromUser: targetUserId
    });

    // Notify the user about the response
    const leader = await User.findById(req.user.id).select('name');
    await Notification.create({
      recipient: targetUserId,
      type: status,
      message: `${leader.name} ${status} your request to join "${team.name}"`,
      fromUser: req.user.id,
      teamId: team._id
    });

    // Emit real-time event
    const io = req.app.get('io');
    if (io) {
      const event = status === 'accepted' ? 'join:accepted' : 'join:rejected';
      io.emit(event, { teamId: team._id, userId: targetUserId });
    }

    res.json(team);
  } catch (err) {
    console.error('Join request response error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   DELETE api/teams/:id/invites/:userId
// @desc    Cancel a pending invite
// @access  Private — leader only
// ─────────────────────────────────────────────────────────────
router.delete('/:id/invites/:userId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });

    // Only leader can cancel invites
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Only the team leader can cancel invites' });
    }

    const targetUserId = req.params.userId;
    const inviteIndex = team.invites.findIndex(
      inv => inv.user.toString() === targetUserId && inv.status === 'pending'
    );

    if (inviteIndex === -1) {
      return res.status(404).json({ msg: 'Pending invite not found' });
    }

    // Remove the invite
    team.invites.splice(inviteIndex, 1);
    await team.save();

    // Remove the associated notification
    await Notification.deleteOne({
      recipient: targetUserId,
      type: 'invite',
      teamId: team._id
    });

    res.json(team);
  } catch (err) {
    console.error('Cancel invite error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
