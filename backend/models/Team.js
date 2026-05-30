const mongoose = require('mongoose');

// ── Sub-schema for invite / join-request entries ──
// Reused for both `invites` and `joinRequests` arrays
const requestSubSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  message: { type: String, maxlength: 500 }, // Optional pitch message
  createdAt: { type: Date, default: Date.now }
}, { _id: true }); // _id: true gives each entry its own id for easy lookup

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  hackathonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon' },
  leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  requiredSkills: [{ type: String }],
  status: {
    type: String,
    enum: ['Forming', 'Full', 'Submitted'],
    default: 'Forming'
  },
  maxSize: { type: Number, default: 4 },

  // ── Invite & Join-Request Tracking ──
  invites: [requestSubSchema],
  joinRequests: [requestSubSchema]
}, { timestamps: true });

module.exports = mongoose.model('Team', TeamSchema);
