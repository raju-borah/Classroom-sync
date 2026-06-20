import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiCall, apiCallBlob } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useSessionStore } from '../../store/useSessionStore';

export const useDashboardActions = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const setActiveSession = useSessionStore((state) => state.setActiveSession);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => apiCall('/sessions'),
  });

  const createSessionMutation = useMutation({
    mutationFn: () => apiCall('/sessions', { method: 'POST', body: JSON.stringify({ title }) }),
    onSuccess: (data) => {
      setActiveSession(data.id, data.sessionCode);
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      navigate(`/classroom`);
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: (sessionId: string) => apiCall(`/sessions/${sessionId}/end`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleJoin = (id: string, code: string) => {
    setActiveSession(id, code);
    navigate('/classroom');
  };

  const downloadExport = async (sessionId: string, sessionCode: string) => {
    try {
      const blob = await apiCallBlob(`/export/${sessionId}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `session-summary-${sessionCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      alert('Failed to export session');
    }
  };

  return {
    user,
    title,
    setTitle,
    sessions,
    isLoading,
    createSessionMutation,
    endSessionMutation,
    handleLogout,
    handleJoin,
    downloadExport,
  };
};
