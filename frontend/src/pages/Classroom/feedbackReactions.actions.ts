import { useState, useEffect } from 'react';
import { socketManager } from '../../socket';
import { useSessionStore } from '../../store/useSessionStore';

export const REACTIONS = ['👍', '👎', '🙋', '🎉', '❤️'];

export const useFeedbackActions = () => {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const { activeSessionCode } = useSessionStore();

  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    socket.on('feedback:update', (data: { reaction: string }) => {
      setCounts((prev) => ({
        ...prev,
        [data.reaction]: (prev[data.reaction] || 0) + 1,
      }));
      setTimeout(() => {
        setCounts((prev) => ({
          ...prev,
          [data.reaction]: Math.max(0, (prev[data.reaction] || 1) - 1),
        }));
      }, 5000);
    });

    return () => {
      socket.off('feedback:update');
    };
  }, []);

  const handleReact = (reaction: string) => {
    const socket = socketManager.connect();
    if (socket && activeSessionCode) {
      socket.emit('feedback:add', { sessionCode: activeSessionCode, reaction });
      setCounts((prev) => ({ ...prev, [reaction]: (prev[reaction] || 0) + 1 }));
      setTimeout(() => {
        setCounts((prev) => ({ ...prev, [reaction]: Math.max(0, (prev[reaction] || 1) - 1) }));
      }, 5000);
    }
  };

  return {
    counts,
    handleReact,
    REACTIONS,
  };
};
