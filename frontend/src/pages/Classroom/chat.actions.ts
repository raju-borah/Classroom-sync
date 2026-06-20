import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useSessionStore } from '../../store/useSessionStore';
import { socketManager } from '../../socket';
import { apiCall } from '../../services/api';

export interface Message {
  id: string;
  user: { name: string };
  message: string;
  createdAt: string;
}

export const useChatActions = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const user = useAuthStore((state) => state.user);
  const { activeSessionCode, activeSessionId } = useSessionStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeSessionId) {
      apiCall(`/chat/${activeSessionId}`)
        .then((data) => setMessages(data))
        .catch(console.error);
    }
  }, [activeSessionId]);

  useEffect(() => {
    const socket = socketManager.connect();
    if (!socket) return;

    socket.on('chat:receive', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off('chat:receive');
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeSessionId || !activeSessionCode || !user) return;

    const messageText = input;
    setInput('');

    try {
      const newMessage = await apiCall(`/chat/${activeSessionId}`, {
        method: 'POST',
        body: JSON.stringify({ message: messageText }),
      });

      setMessages((prev) => [...prev, newMessage]);
      const socket = socketManager.connect();
      socket.emit('chat:send', { sessionCode: activeSessionCode, message: newMessage });
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  return {
    messages,
    input,
    setInput,
    user,
    messagesEndRef,
    handleSend,
  };
};
