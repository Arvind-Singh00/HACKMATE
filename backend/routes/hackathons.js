const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Hackathon = require('../models/Hackathon');

// @route   GET api/hackathons
// @desc    Get all hackathons
// @access  Public
router.get('/', async (req, res) => {
  try {
    const hackathons = await Hackathon.find().sort({ registrationDeadline: 1 });
    res.json(hackathons);
  } catch (err) {
    const fs = require('fs');
    fs.appendFileSync('error.log', `${new Date().toISOString()} - Get Hackathons Error: ${err.stack}\n`);
    console.error(err.message);
    res.status(500).json({ msg: 'Server error', error: err.message, stack: err.stack });
  }
});

// @route   GET api/hackathons/organizer/mine
// @desc    Get hackathons organized by current user
// @access  Private (Organizer only)
router.get('/organizer/mine', auth, async (req, res) => {
  try {
    const hackathons = await Hackathon.find({ organizer: req.user.id }).sort({ createdAt: -1 });
    res.json(hackathons);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   GET api/hackathons/:id
// @desc    Get a single hackathon by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ msg: 'Hackathon not found' });
    res.json(hackathon);
  } catch (err) {
    if (err.kind === 'ObjectId' || err.name === 'CastError') {
      return res.status(404).json({ msg: 'Hackathon not found' });
    }
    console.error(err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST api/hackathons/seed
// @desc    Seed some initial hackathons
// @access  Public
router.post('/seed', async (req, res) => {
  try {
    await Hackathon.deleteMany(); // Clear existing
    const seedData = [
      {
        title: "Smart India Hackathon 2026",
        description: "World's biggest open innovation model",
        registrationDeadline: new Date('2026-08-01'),
        startDate: new Date('2026-09-01'),
        endDate: new Date('2026-09-03'),
        websiteUrl: "https://sih.gov.in",
        type: "Hybrid",
        tags: ["Open Innovation", "Government"]
      },
      {
        title: "Global Web3 Hackathon",
        description: "Build the future of decentralized web",
        registrationDeadline: new Date('2026-06-15'),
        startDate: new Date('2026-06-20'),
        endDate: new Date('2026-06-22'),
        websiteUrl: "https://web3hack.example.com",
        type: "Online",
        tags: ["Web3", "Blockchain"]
      }
    ];

    await Hackathon.insertMany(seedData);
    res.json({ msg: "Seed completed successfully!" });
  } catch (err) {
    const fs = require('fs');
    fs.appendFileSync('error.log', `${new Date().toISOString()} - Seed Hackathons Error: ${err.stack}\n`);
    console.error(err.message);
    res.status(500).json({ msg: 'Server error', error: err.message, stack: err.stack });
  }
});

// @route   POST api/hackathons
// @desc    Create a new hackathon
// @access  Private (Organizer only)
router.post('/', auth, async (req, res) => {
  try {
    const newHackathon = new Hackathon({
      ...req.body,
      organizer: req.user.id
    });
    const hackathon = await newHackathon.save();
    res.json(hackathon);
  } catch (err) {
    console.error('Create hackathon error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// @route   PUT api/hackathons/:id
// @desc    Update a hackathon
// @access  Private (Organizer only)
router.put('/:id', auth, async (req, res) => {
  try {
    let hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ msg: 'Hackathon not found' });
    
    // Check if user is the organizer
    if (hackathon.organizer && hackathon.organizer.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    hackathon = await Hackathon.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(hackathon);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   DELETE api/hackathons/:id
// @desc    Delete a hackathon
// @access  Private (Organizer only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ msg: 'Hackathon not found' });

    // Check if user is the organizer
    if (hackathon.organizer && hackathon.organizer.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await hackathon.deleteOne();
    res.json({ msg: 'Hackathon removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
