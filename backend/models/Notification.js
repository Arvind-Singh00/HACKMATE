const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  // The user who receives this notification
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Notification category — drives how the frontend renders it
  type: {
    type: String,
    enum: ['invite', 'accepted', 'rejected', 'deadline', 'join_request'],
    required: true
  },

  // Human-readable notification text
  message: { type: String, required: true },

  // Who triggered the notification (optional for system-generated ones like deadline)
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Related team (if any)
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },

  // Read/unread state
  read: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
