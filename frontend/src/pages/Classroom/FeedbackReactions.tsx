import { useFeedbackActions } from './feedbackReactions.actions';

export const FeedbackReactions = () => {
  const { counts, handleReact, REACTIONS } = useFeedbackActions();

  return (
    <div className="flex flex-col bg-white/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 overflow-hidden ring-1 ring-slate-900/5 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
      <div className="bg-white/50 p-4 border-b border-slate-100/80">
        <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Quick Reactions
        </h2>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-center gap-2">
        <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          {REACTIONS.map(emoji => (
            <button 
              key={emoji}
              onClick={() => handleReact(emoji)}
              className="relative p-2.5 sm:p-3 rounded-xl bg-white shadow-sm hover:shadow-md border border-slate-100 text-xl sm:text-2xl transition-all duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-rose-200 active:scale-95 group"
            >
              <div className="group-hover:animate-bounce">{emoji}</div>
              {counts[emoji] > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-md animate-in zoom-in duration-200">
                  {counts[emoji]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
