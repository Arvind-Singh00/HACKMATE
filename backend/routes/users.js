const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// ─────────────────────────────────────────────────────────────
// @route   GET api/users/browse
// @desc    Paginated browse with filters (skills, role, college, etc.)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.get('/browse', auth, async (req, res) => {
  try {
    const {
      skills, role, college, yearOfStudy, availability,
      hackathonInterests, search, sort = 'recent',
      page = 1, limit = 12
    } = req.query;

    // Start with a filter that excludes the requesting user, passwords, and organizers
    const filter = { _id: { $ne: req.user.id }, accountType: { $ne: 'organizer' } };

    // ── Skill filter: match users who have ANY of the requested skills ──
    if (skills) {
      const skillArr = skills.split(',').map(s => s.trim());
      filter.skills = { $in: skillArr };
    }

    // ── Role: exact match ──
    if (role) {
      filter.role = role;
    }

    // ── College: partial, case-insensitive ──
    if (college) {
      filter.college = { $regex: college, $options: 'i' };
    }

    // ── Year of Study: exact ──
    if (yearOfStudy) {
      filter.yearOfStudy = Number(yearOfStudy);
    }

    // ── Availability: boolean ──
    if (availability !== undefined) {
      filter.availability = availability === 'true';
    }

    // ── Hackathon Interests: match any ──
    if (hackathonInterests) {
      const interestArr = hackathonInterests.split(',').map(s => s.trim());
      filter.hackathonInterests = { $in: interestArr };
    }

    // ── Free-text search: name or bio ──
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    // ── Sort options ──
    let sortOption = {};
    if (sort === 'experienced') {
      sortOption = { pastHackathons: -1 }; // most experienced first
    } else {
      sortOption = { createdAt: -1 }; // most recently registered first
    }

    // ── Pagination ──
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const pageNum = isNaN(parsedPage) ? 1 : Math.max(1, parsedPage);
    const limitNum = isNaN(parsedLimit) ? 12 : Math.max(1, Math.min(100, parsedLimit)); // cap at 100
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter)
    ]);

    res.json({
      users,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum
    });
  } catch (err) {
    console.error('Browse users error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   GET api/users/match
// @desc    Get potential matches (users with availability = true)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.get('/match', auth, async (req, res) => {
  try {
    const { page, limit } = req.query;
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    
    const pageNum = isNaN(parsedPage) ? 1 : Math.max(1, parsedPage);
    const limitNum = isNaN(parsedLimit) ? 6 : Math.max(1, Math.min(50, parsedLimit));
    const skip = (pageNum - 1) * limitNum;

    const filter = {
      availability: true,
      _id: { $ne: req.user.id },
      accountType: { $ne: 'organizer' }
    };

    const [matches, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter)
    ]);

    res.json({
      matches,
      nextPage: skip + limitNum < total ? pageNum + 1 : null,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum
    });
  } catch (err) {
    console.error('Match error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   GET api/users/:id
// @desc    Get a single user by ID (public profile)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Get user error:', err.message);
    // Handle invalid ObjectId format gracefully
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.status(500).json({ msg: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// @route   PUT api/users/profile
// @desc    Update current user's profile (all fields)
// @access  Private
// ─────────────────────────────────────────────────────────────
router.put('/profile', auth, async (req, res) => {
  // All updatable profile fields — destructure from request body
  const {
    college, skills, role, pastHackathons, availability,
    yearOfStudy, experienceLevel, bio, github, linkedin,
    lookingFor, hackathonInterests, hackathonHistory
  } = req.body;

  try {
    let user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Only overwrite fields that were actually sent in the request
    if (college !== undefined) user.college = college;
    if (skills !== undefined) user.skills = skills;
    if (role !== undefined) user.role = role;
    if (pastHackathons !== undefined) user.pastHackathons = pastHackathons;
    if (availability !== undefined) user.availability = availability;
    if (yearOfStudy !== undefined) user.yearOfStudy = yearOfStudy;
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (bio !== undefined) user.bio = bio;
    if (github !== undefined) user.github = github;
    if (linkedin !== undefined) user.linkedin = linkedin;
    if (lookingFor !== undefined) user.lookingFor = lookingFor;
    if (hackathonInterests !== undefined) user.hackathonInterests = hackathonInterests;
    if (hackathonHistory !== undefined) user.hackathonHistory = hackathonHistory;

    await user.save();
    // Return user without password
    const updatedUser = user.toObject();
    delete updatedUser.password;
    res.json(updatedUser);
  } catch (err) {
    console.error('Update profile error:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});



module.exports = router;
