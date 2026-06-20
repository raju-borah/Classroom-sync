import { useState, useEffect } from 'react';
import { useSessionStore } from '../../store/useSessionStore';
import { socketManager } from '../../socket';

export const useSharedNotesActions = () => {
  const [content, setContent] = useState('');
  const { activeSessionCode } = useSessionStore();

  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    socket.on('note:sync', (newContent: string) => {
      setContent(newContent);
    });

    return () => {
      socket.off('note:sync');
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    
    const socket = socketManager.connect();
    if (socket && activeSessionCode) {
      socket.emit('note:update', { sessionCode: activeSessionCode, content: newContent });
    }
  };

  return {
    content,
    handleChange,
  };
};
