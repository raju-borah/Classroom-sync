import { useParticipantsActions } from './participants.actions';

export const Participants = () => {
  const { user, otherParticipants } = useParticipantsActions();

  return (
    <div className="flex flex-col h-full bg-white/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 overflow-hidden ring-1 ring-slate-900/5 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
      <div className="bg-white/50 p-5 border-b border-slate-100/80 flex items-center justify-between">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          Participants
        </h2>
        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
          {otherParticipants.length + 1} Online
        </span>
      </div>
      <div className="p-3 flex-1 overflow-y-auto chat-scrollbar">
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/50 hover:bg-indigo-50 transition-colors">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white"></span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-800">You</span>
              <span className="text-xs font-medium text-slate-500">{user?.role || 'Student'}</span>
            </div>
          </div>
          {otherParticipants.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50/80 transition-colors cursor-default group">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-slate-200 group-hover:bg-indigo-100 flex items-center justify-center text-slate-600 group-hover:text-indigo-600 font-bold transition-colors">
                  {p.name?.[0]?.toUpperCase() || 'P'}
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-700">{p.name}</span>
                <span className="text-xs font-medium text-slate-500">{p.role === 'TEACHER' ? 'Teacher' : 'Student'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
