import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SessionState {
  activeSessionId: string | null;
  activeSessionCode: string | null;
  setActiveSession: (id: string, code: string) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      activeSessionId: null,
      activeSessionCode: null,
      setActiveSession: (id, code) => set({ activeSessionId: id, activeSessionCode: code }),
      clearSession: () => set({ activeSessionId: null, activeSessionCode: null }),
    }),
    {
      name: 'classsync-session',
    }
  )
);
