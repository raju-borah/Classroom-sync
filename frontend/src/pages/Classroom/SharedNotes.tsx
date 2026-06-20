import React from 'react';
import { useSharedNotesActions } from './sharedNotes.actions';

export const SharedNotes = () => {
  const { content, handleChange } = useSharedNotesActions();

  return (
    <div className="flex flex-col h-full bg-white/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 overflow-hidden ring-1 ring-slate-900/5 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
      <div className="bg-white/50 p-5 border-b border-slate-100/80 flex justify-between items-center">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
          <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          Shared Notes
        </h2>
        <div className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm border border-amber-100">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          Live Sync
        </div>
      </div>
      <div className="flex-1 p-5 bg-slate-50/30 flex flex-col min-h-0">
        <textarea
          value={content}
          onChange={handleChange}
          placeholder="Start typing to collaborate with your class..."
          className="w-full h-full p-5 rounded-2xl bg-white border border-slate-200/60 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all resize-none text-slate-800 leading-relaxed shadow-inner chat-scrollbar font-medium text-base sm:text-lg"
        />
      </div>
    </div>
  );
};
