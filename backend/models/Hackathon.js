const mongoose = require('mongoose');

const HackathonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  websiteUrl: { type: String },
  type: { type: String, enum: ['Online', 'In-Person', 'Hybrid', 'online', 'in-person', 'hybrid'], default: 'Online' },
  registrationDeadline: { type: Date },  // kept for backward compat
  registrationStart: { type: Date },
  registrationEnd: { type: Date },
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, enum: ['draft', 'published', 'ongoing', 'completed'], default: 'draft' },
  teamSize: {
    min: { type: Number, default: 1 },
    max: { type: Number, default: 4 }
  },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Hackathon', HackathonSchema);
