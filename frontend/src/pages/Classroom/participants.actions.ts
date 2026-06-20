import { useEffect, useState } from 'react';
import { socketManager } from '../../socket';
import { useAuthStore } from '../../store/useAuthStore';

export interface ParticipantInfo {
  id: string;
  name: string;
  role?: string;
}

export const useParticipantsActions = () => {
  const [participants, setParticipants] = useState<ParticipantInfo[]>([]);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    socket.on('participants:list', (list: ParticipantInfo[]) => {
      setParticipants(list);
    });

    socket.on('participant:joined', (newUser: ParticipantInfo) => {
      setParticipants(prev => {
        if (prev.find(p => p.id === newUser.id)) return prev;
        return [...prev, newUser];
      });
    });

    socket.on('participant:left', (data: { id: string }) => {
      setParticipants(prev => prev.filter(p => p.id !== data.id));
    });

    return () => {
      socket.off('participants:list');
      socket.off('participant:joined');
      socket.off('participant:left');
    };
  }, []);

  const otherParticipants = participants.filter(p => p.id !== user?.id);

  return {
    user,
    participants,
    otherParticipants,
  };
};
