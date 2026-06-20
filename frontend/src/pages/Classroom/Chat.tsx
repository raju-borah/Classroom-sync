import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useChatActions } from './chat.actions';

export const Chat = () => {
  const { messages, input, setInput, user, messagesEndRef, handleSend } = useChatActions();

  return (
    <div className="flex flex-col h-full bg-white/95 rounded-2xl shadow-xl border border-indigo-100 overflow-hidden ring-1 ring-black/5">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 shadow-sm flex justify-between items-center z-10">
        <h2 className="font-bold text-white tracking-wide text-lg flex items-center gap-2">
          Chat Room
        </h2>
        <div className="flex items-center gap-2 px-2 py-1 bg-white/20 rounded-full border border-white/10">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400"></span>
          </span>
          <span className="text-xs font-medium text-white/90">Live</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 chat-scrollbar bg-slate-50/50">
        {messages.map((msg, idx) => {
          const isMe = msg.user.name === user?.name;
          return (
            <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <span className={`text-[11px] font-semibold mb-1.5 px-1 ${isMe ? 'text-indigo-400' : 'text-slate-500'}`}>
                {isMe ? 'You' : msg.user.name} <span className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 font-normal ml-1">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </span>
              <div className={`px-4 py-2.5 rounded-2xl w-max max-w-[85%] text-sm leading-relaxed shadow-sm transition-all ${isMe ? 'bg-indigo-600 text-white rounded-tr-sm hover:bg-indigo-700' : 'bg-white text-slate-800 rounded-tl-sm border border-slate-100 hover:shadow-md'}`}>
                {msg.message}
              </div>
            </div>
          );
        })}
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-50 space-y-3">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mb-2">
              <span className="text-2xl">👋</span>
            </div>
            <p className="text-slate-500 text-sm font-medium">No messages yet</p>
            <p className="text-slate-400 text-xs">Be the first to start the conversation!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-slate-50 border-slate-200 focus:bg-white focus:ring-indigo-500 transition-all rounded-full px-5"
        />
        <Button type="submit" className="rounded-full px-6 shadow-md hover:shadow-lg transition-all active:scale-95 bg-indigo-600 hover:bg-indigo-700">
          Send
        </Button>
      </form>
    </div>
  );
};
