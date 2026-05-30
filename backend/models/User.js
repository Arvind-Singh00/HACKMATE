const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  // ── Core Auth Fields ──
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  accountType: { type: String, enum: ['hacker', 'organizer'], default: 'hacker' },

  // ── Academic & Professional Info ──
  college: { type: String },
  yearOfStudy: { type: Number, min: 1, max: 5 },
  experienceLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },

  // ── Profile Details ──
  bio: { type: String, maxlength: 150 },
  github: { type: String },
  linkedin: { type: String },

  // ── Skills & Role ──
  skills: [{ type: String }],
  role: {
    type: String,
    enum: [
      'Frontend', 'Backend', 'Fullstack', 'UI/UX', 'ML/AI',
      'Team Lead', 'Developer', 'Designer', 'ML Engineer', 'Other'
    ],
    default: 'Other'
  },

  // ── Hackathon Preferences ──
  pastHackathons: { type: Number, default: 0 },
  hackathonHistory: [{
    hackathonName: { type: String, required: true },
    teamName: { type: String },
    result: { type: String, enum: ['Winner', 'Finalist', 'Participant', ''], default: '' }
  }],
  availability: { type: Boolean, default: true },
  lookingFor: {
    type: String,
    enum: ['Teammates', 'Team', 'Both'],
    default: 'Both'
  },
  hackathonInterests: [{ type: String }]  // e.g. 'SIH', 'MLH', 'Internal', 'National', 'International'
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
