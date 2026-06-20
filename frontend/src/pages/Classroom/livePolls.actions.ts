import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/useAuthStore';
import { useSessionStore } from '../../store/useSessionStore';
import { socketManager } from '../../socket';
import { apiCall } from '../../services/api';

export const useLivePollsActions = () => {
  const user = useAuthStore((state) => state.user);
  const { activeSessionId, activeSessionCode } = useSessionStore();
  const queryClient = useQueryClient();

  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isCreating, setIsCreating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: polls } = useQuery({
    queryKey: ['polls', activeSessionId],
    queryFn: () => apiCall(`/polls/${activeSessionId}`),
    enabled: !!activeSessionId,
  });

  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    socket.on('poll:new', () => {
      queryClient.invalidateQueries({ queryKey: ['polls', activeSessionId] });
    });

    socket.on('poll:update', () => {
      queryClient.invalidateQueries({ queryKey: ['polls', activeSessionId] });
    });

    return () => {
      socket.off('poll:new');
      socket.off('poll:update');
    };
  }, [activeSessionId, queryClient]);

  const createMutation = useMutation({
    mutationFn: () =>
      apiCall('/polls', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: activeSessionId,
          question,
          options: options.filter((o) => o.trim() !== ''),
        }),
      }),
    onSuccess: (data) => {
      const socket = socketManager.connect();
      if (socket && activeSessionCode) {
        socket.emit('poll:create', { sessionCode: activeSessionCode, poll: data });
      }
      setIsCreating(false);
      setQuestion('');
      setOptions(['', '']);
      queryClient.invalidateQueries({ queryKey: ['polls', activeSessionId] });
    },
  });

  const voteMutation = useMutation({
    mutationFn: ({ pollId, optionId }: { pollId: string; optionId: string }) =>
      apiCall('/polls/vote', {
        method: 'POST',
        body: JSON.stringify({ pollId, optionId }),
      }),
    onSuccess: (data, variables) => {
      const socket = socketManager.connect();
      if (socket && activeSessionCode) {
        socket.emit('poll:vote', { sessionCode: activeSessionCode, ...variables });
      }
      queryClient.invalidateQueries({ queryKey: ['polls', activeSessionId] });
    },
  });

  const endMutation = useMutation({
    mutationFn: (pollId: string) => apiCall(`/polls/${pollId}/end`, { method: 'POST' }),
    onSuccess: () => {
      const socket = socketManager.connect();
      if (socket && activeSessionCode) {
        socket.emit('poll:vote', { sessionCode: activeSessionCode });
      }
      queryClient.invalidateQueries({ queryKey: ['polls', activeSessionId] });
    },
  });

  const handleAddOption = () => setOptions([...options, '']);
  const handleOptionChange = (index: number, val: string) => {
    const newOptions = [...options];
    newOptions[index] = val;
    setOptions(newOptions);
  };

  const activePoll = polls?.find((p: any) => p.isActive);
  const totalVotes = activePoll
    ? activePoll.options.reduce((acc: number, opt: any) => acc + opt.votes.length, 0)
    : 0;
  const chartData =
    activePoll?.options.map((opt: any) => ({
      name: opt.label,
      votes: opt.votes.length,
    })) || [];

  return {
    user,
    activePoll,
    totalVotes,
    chartData,
    isModalOpen,
    setIsModalOpen,
    isCreating,
    setIsCreating,
    question,
    setQuestion,
    options,
    handleAddOption,
    handleOptionChange,
    createMutation,
    voteMutation,
    endMutation,
  };
};
