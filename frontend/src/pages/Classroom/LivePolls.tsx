import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useLivePollsActions } from './livePolls.actions';

export const LivePolls = () => {
  const {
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
  } = useLivePollsActions();

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="flex flex-col h-full bg-white/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 overflow-hidden ring-1 ring-slate-900/5 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] cursor-pointer group"
      >
        <div className="bg-white/50 p-4 border-b border-slate-100/80 flex justify-between items-center group-hover:bg-indigo-50/50 transition-colors">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            Live Polls
          </h2>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${activePoll ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
            {activePoll ? '1 Active' : 'None'}
          </span>
        </div>
        <div className="p-4 flex-1 flex flex-col items-center justify-center text-center">
          {activePoll ? (
            <>
              <h3 className="font-bold text-slate-700 text-base mb-1 truncate w-full px-2">{activePoll.question}</h3>
              <p className="text-sm text-slate-500 font-medium">{totalVotes} Total Votes</p>
              <p className="text-xs text-indigo-500 mt-2 font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                Click to open <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              </p>
            </>
          ) : (
            <>
              <p className="text-slate-500 font-medium text-sm">No active polls</p>
              {user?.role === 'TEACHER' && <p className="text-xs text-indigo-500 mt-1 font-bold group-hover:underline">Click to create one</p>}
            </>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden ring-1 ring-slate-900/10 animate-in zoom-in-95 duration-300">
            <div className="bg-slate-50/80 p-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Live Polls
              </h2>
              <div className="flex items-center gap-3">
                {user?.role === 'TEACHER' && !isCreating && !activePoll && (
                  <Button variant="secondary" onClick={() => setIsCreating(true)} className="py-1.5 px-4 text-sm font-semibold rounded-full bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-all text-slate-700">New Poll</Button>
                )}
                {user?.role === 'TEACHER' && !isCreating && activePoll && (
                  <Button variant="danger" onClick={() => endMutation.mutate(activePoll.id)} isLoading={endMutation.isPending} className="py-1.5 px-4 text-sm font-semibold rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 bg-gradient-to-r from-rose-500 to-red-600 text-white border-0">End Poll</Button>
                )}
                <button onClick={() => { setIsModalOpen(false); setIsCreating(false); }} className="p-2 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors focus:outline-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto chat-scrollbar">
              {isCreating ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Input label="Question" value={question} onChange={e => setQuestion(e.target.value)} className="bg-slate-50 border-slate-200 focus:bg-white focus:ring-indigo-500" />
                  <div className="space-y-2">
                    {options.map((opt, i) => (
                      <Input key={i} placeholder={`Option ${i + 1}`} value={opt} onChange={e => handleOptionChange(i, e.target.value)} className="bg-slate-50 border-slate-200 focus:bg-white focus:ring-indigo-500" />
                    ))}
                  </div>
                  <Button variant="ghost" onClick={handleAddOption} className="text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium">
                    + Add Option
                  </Button>
                  <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <Button onClick={() => createMutation.mutate()} isLoading={createMutation.isPending} disabled={!question || options.filter(o => o.trim() !== '').length < 2} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 shadow-md">
                      Create Poll
                    </Button>
                    <Button variant="ghost" onClick={() => setIsCreating(false)} className="rounded-full px-6 hover:bg-slate-100">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : activePoll ? (
                <div className="flex flex-col h-full animate-in fade-in duration-500">
                  <h3 className="text-xl font-bold text-slate-800 mb-6 leading-tight text-center">{activePoll.question}</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                    {activePoll.options.map((opt: any) => (
                      <button
                        key={opt.id}
                        className="w-full text-left px-5 py-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 group relative overflow-hidden"
                        onClick={() => voteMutation.mutate({ pollId: activePoll.id, optionId: opt.id })}
                      >
                        <span className="font-semibold text-slate-700 group-hover:text-indigo-700 transition-colors relative z-10">{opt.label}</span>
                        <div className="absolute top-0 right-0 h-full w-2 bg-gradient-to-b from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      </button>
                    ))}
                  </div>

                  <div className="w-full h-[250px] sm:h-[350px] p-5 bg-slate-50/80 rounded-2xl border border-slate-100 shadow-inner">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#818cf8" />
                            <stop offset="100%" stopColor="#4f46e5" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#475569', fontSize: 13, fontWeight: 600 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          cursor={{ fill: '#f1f5f9', opacity: 0.5 }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="votes" radius={[0, 8, 8, 0]} barSize={28} animationDuration={1000}>
                          {chartData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill="url(#colorGradient)" />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400 space-y-4 opacity-70">
                  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center">
                    <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                  </div>
                  <p className="font-semibold text-lg">No active polls</p>
                  {user?.role === 'TEACHER' && <p className="text-sm">Click "New Poll" above to create one.</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
