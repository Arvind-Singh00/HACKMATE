import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { Send } from 'lucide-react';
import { getTeamMessages, sendTeamMessage } from '../../api/messages';
import useAuthStore from '../../store/authStore';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { cn } from '../../utils/cn';

const SOCKET_URL = 'http://localhost:5000';

export default function TeamChat({ teamId }) {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  // Fetch initial messages
  const { data, isLoading } = useQuery({
    queryKey: ['messages', teamId],
    queryFn: () => getTeamMessages(teamId),
    onSuccess: (res) => {
      setMessages(res.data);
      scrollToBottom();
    }
  });

  // Socket setup
  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join_room', teamId);

    socketRef.current.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      scrollToBottom();
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [teamId]);

  // Update messages state if query data changes
  useEffect(() => {
    if (data?.data) {
      setMessages(data.data);
      scrollToBottom();
    }
  }, [data]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMutation = useMutation({
    mutationFn: (text) => sendTeamMessage(teamId, text),
    onSuccess: (res) => {
      const msg = res.data;
      // We don't need to append locally if socket also emits to sender, 
      // but if socket only emits to OTHERS, we append locally. 
      // The backend 'io.to(room).emit' sends to everyone, including sender.
      // Actually, wait, our backend POST /messages/:teamId doesn't emit via socket right now.
      // We emit via frontend!
      socketRef.current.emit('send_message', { ...msg, teamId });
      setMessages((prev) => [...prev, msg]);
      setText('');
      scrollToBottom();
    }
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMutation.mutate(text);
  };

  if (isLoading) {
    return <Card className="p-6 h-[400px] flex items-center justify-center text-dark-400">Loading chat...</Card>;
  }

  return (
    <Card className="flex flex-col h-[500px] overflow-hidden">
      <div className="p-4 border-b border-dark-700 bg-dark-800/50">
        <h3 className="font-bold flex items-center">Team Chat</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => {
          const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
          return (
            <div key={msg._id || i} className={cn('flex flex-col', isMe ? 'items-end' : 'items-start')}>
              <div className="flex items-end gap-2 max-w-[80%]">
                {!isMe && (
                  <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {msg.sender?.name?.charAt(0) || '?'}
                  </div>
                )}
                <div className={cn(
                  'px-4 py-2 rounded-2xl',
                  isMe ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-dark-800 text-dark-50 border border-dark-700 rounded-bl-sm'
                )}>
                  {!isMe && <p className="text-xs text-primary-400 mb-1 font-medium">{msg.sender?.name}</p>}
                  <p className="text-sm">{msg.text}</p>
                </div>
              </div>
              <span className="text-[10px] text-dark-400 mt-1 px-1">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-dark-700 bg-dark-900 flex gap-2">
        <Input 
          value={text} 
          onChange={e => setText(e.target.value)}
          placeholder="Type a message..."
          className="mb-0 border-dark-700 focus:border-primary-500"
        />
        <Button type="submit" variant="primary" className="px-4" disabled={!text.trim() || sendMutation.isLoading}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </Card>
  );
}
