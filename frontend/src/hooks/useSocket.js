import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import useNotifStore from '../store/notifStore';

const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

export default function useSocket(userId) {
  const socketRef = useRef(null);
  const addNotification = useNotifStore((s) => s.addNotification);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('notification', (data) => {
      addNotification(data);
    });

    // Team real-time events
    socketRef.current.on('invite:accepted', () => {
      queryClient.invalidateQueries(['team']);
      queryClient.invalidateQueries(['myTeams']);
    });

    socketRef.current.on('invite:rejected', () => {
      queryClient.invalidateQueries(['team']);
    });

    socketRef.current.on('member:left', () => {
      queryClient.invalidateQueries(['team']);
      queryClient.invalidateQueries(['myTeams']);
    });

    socketRef.current.on('join:requested', () => {
      queryClient.invalidateQueries(['team']);
      queryClient.invalidateQueries(['notifications']);
    });

    socketRef.current.on('join:accepted', () => {
      queryClient.invalidateQueries(['team']);
      queryClient.invalidateQueries(['myTeams']);
    });

    socketRef.current.on('join:rejected', () => {
      queryClient.invalidateQueries(['team']);
    });

    socketRef.current.on('invite:sent', () => {
      queryClient.invalidateQueries(['notifications']);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [userId, addNotification, queryClient]);

  return socketRef;
}
