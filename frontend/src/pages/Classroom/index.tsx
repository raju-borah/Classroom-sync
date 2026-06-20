import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { socketManager } from '../../socket';
import { useAuthStore } from '../../store/useAuthStore';
import { useSessionStore } from '../../store/useSessionStore';

import { Chat } from './Chat';
import { FeedbackReactions } from './FeedbackReactions';
import { LivePolls } from './LivePolls';
import { Participants } from './Participants';
import { SharedNotes } from './SharedNotes';

export const Classroom = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { activeSessionId, activeSessionCode, clearSession } = useSessionStore();

  useEffect(() => {
    if (!activeSessionId || !activeSessionCode) {
      navigate(user?.role === 'TEACHER' ? '/teacher/dashboard' : '/student/join');
      return;
    }

    const socket = socketManager.connect();

    // Join room
    socket.emit('session:join', {
      sessionCode: activeSessionCode,
      user: { id: user?.id, name: user?.name, role: user?.role }
    });

    return () => {
      socket.emit('session:leave', {
        sessionCode: activeSessionCode,
        userId: user?.id
      });
      socketManager.disconnect();
    };
  }, [activeSessionId, activeSessionCode, navigate, user]);

  const handleLeave = () => {
    clearSession();
    navigate(user?.role === 'TEACHER' ? '/teacher/dashboard' : '/student/join');
  };

  if (!activeSessionId) return null;

  return (
    <div className="h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-purple-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white overflow-hidden">
      <header className="bg-white/95 border-b border-white shadow-sm px-4 py-2.5 flex justify-between items-center z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 w-9 h-9 rounded-xl shadow-lg flex items-center justify-center text-white font-bold text-lg ring-2 ring-indigo-500/20 ring-offset-1">
            CS
          </div>
          <div>
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-700 leading-tight">Classroom Sync</h1>
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Code: <span className="text-slate-800 font-bold px-1.5 py-0.5 bg-slate-200/50 rounded-md">{activeSessionCode}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block leading-tight">
            <p className="text-sm font-bold text-slate-800">{user?.name}</p>
            <p className="text-[10px] font-medium text-indigo-600 bg-indigo-50 inline-block px-2 py-0.5 rounded-full mt-0.5">{user?.role}</p>
          </div>
          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
          <Button variant="danger" onClick={handleLeave} className="py-1.5 px-4 text-xs font-semibold rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 bg-gradient-to-r from-rose-500 to-red-600 text-white border-0">
            Leave
          </Button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-3 p-3 sm:gap-4 sm:p-4 overflow-hidden max-w-[1920px] mx-auto w-full min-h-0">
        {/* Left Column: Participants & Reactions */}
        <aside className="w-full lg:w-72 flex-shrink-0 flex flex-col gap-3 sm:gap-4 animate-in slide-in-from-left-4 duration-500 fade-in min-h-0">
          <div className="flex-1 min-h-0">
            <Participants />
          </div>
          <div className="flex-shrink-0">
            <FeedbackReactions />
          </div>
        </aside>

        {/* Middle Column: Shared Notes & Polls */}
        <section className="flex-1 flex flex-col gap-3 sm:gap-4 overflow-hidden animate-in slide-in-from-bottom-4 duration-500 fade-in delay-100 fill-mode-both min-h-0">
          <div className="flex-1 min-h-0">
            <SharedNotes />
          </div>
          <div className="h-[100px] flex-shrink-0">
            <LivePolls />
          </div>
        </section>

        {/* Right Column: Chat */}
        <aside className="w-full lg:w-[340px] xl:w-96 flex-shrink-0 animate-in slide-in-from-right-4 duration-500 fade-in delay-200 fill-mode-both min-h-0">
          <Chat />
        </aside>
      </main>
    </div>
  );
};
