import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function JoinRequestModal({ isOpen, onClose, teamId, teamName, onConfirm, isLoading }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(teamId, message);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Join ${teamName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-dark-200 mb-1">
            Why are you a good fit? (Optional)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-dark-900 border border-dark-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none"
            rows="4"
            placeholder="Introduce yourself, mention your skills, and tell the leader why you want to join..."
            maxLength={500}
          />
          <div className="text-right text-xs text-dark-400 mt-1">
            {message.length} / 500
          </div>
        </div>
        
        <div className="flex gap-3 justify-end pt-4 border-t border-dark-700">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isLoading}>
            Send Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
