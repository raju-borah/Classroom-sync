import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useDashboardActions } from './dashboard.actions';

export const TeacherDashboard = () => {
  const {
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
  } = useDashboardActions();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-indigo-600">ClassSync</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-600">Welcome, {user?.name}</span>
          <Button variant="ghost" onClick={handleLogout}>Logout</Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-8 mt-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 flex items-end gap-4">
          <div className="flex-1">
            <Input
              label="New Session Title"
              placeholder="e.g., Intro to React"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <Button
            onClick={() => createSessionMutation.mutate()}
            disabled={!title}
            isLoading={createSessionMutation.isPending}
          >
            Create Session
          </Button>
        </div>

        <h2 className="text-xl font-bold text-slate-800 mb-4">Your Sessions</h2>
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-slate-200 rounded-xl"></div>
            <div className="h-20 bg-slate-200 rounded-xl"></div>
          </div>
        ) : (
          <div className="grid gap-4">
            {sessions?.map((s: any) => (
              <div key={s.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center hover:shadow-md transition-shadow">
                <div>
                  <h3 className="font-semibold text-lg text-slate-900">{s.title}</h3>
                  <p className="text-sm text-slate-500">Code: <span className="font-mono font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{s.sessionCode}</span> &bull; Status: {s.status} &bull; {new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => handleJoin(s.id, s.sessionCode)}>
                    {s.status === 'ACTIVE' ? 'Resume' : 'View'}
                  </Button>
                  {s.status === 'ACTIVE' && (
                    <Button 
                      variant="danger" 
                      onClick={() => endSessionMutation.mutate(s.id)}
                      isLoading={endSessionMutation.isPending}
                    >
                      End
                    </Button>
                  )}
                  <Button onClick={() => downloadExport(s.id, s.sessionCode)}>Export PDF</Button>
                </div>
              </div>
            ))}
            {sessions?.length === 0 && <p className="text-slate-500 text-center py-8">No sessions yet. Create one above.</p>}
          </div>
        )}
      </main>
    </div>
  );
};
