import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiCall } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useSessionStore } from '../../store/useSessionStore';

export const JoinSession = () => {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const setActiveSession = useSessionStore(state => state.setActiveSession);
  const navigate = useNavigate();
  const [sessionCode, setSessionCode] = useState('');

  const joinMutation = useMutation({
    mutationFn: () => apiCall('/sessions/join', { method: 'POST', body: JSON.stringify({ sessionCode }) }),
    onSuccess: (data) => {
      setActiveSession(data.id, data.sessionCode);
      navigate(`/classroom`);
    }
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-indigo-600">ClassSync</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">Welcome, {user?.name}</span>
          <Button variant="ghost" onClick={handleLogout}>Logout</Button>
        </div>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Join a Class</h2>
          <p className="text-center text-slate-500 mb-8">Enter the code provided by your teacher</p>
          
          <div className="space-y-4">
            <Input 
              placeholder="e.g., A1B2C3" 
              value={sessionCode} 
              onChange={(e) => setSessionCode(e.target.value.toUpperCase())} 
              className="text-center text-2xl tracking-widest uppercase font-mono"
            />
            {joinMutation.isError && <div className="text-red-500 text-sm text-center">{(joinMutation.error as Error).message}</div>}
            <Button 
              className="w-full h-12 text-lg" 
              onClick={() => joinMutation.mutate()} 
              disabled={!sessionCode || sessionCode.length < 5}
              isLoading={joinMutation.isPending}
            >
              Join Session
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};
