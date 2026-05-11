import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { Chat } from '../../types';
import { MessageSquare, Calendar } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ChatListProps {
  userId: string;
  currentChatId: string | null;
  onSelectChat: (id: string) => void;
}

export function ChatList({ userId, currentChatId, onSelectChat }: ChatListProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'chats'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Chat[];
      setChats(chatData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    return unsubscribe;
  }, [userId]);

  if (loading) {
    return <div className="p-4 text-xs text-[#8e9299]">Loading chats...</div>;
  }

  if (chats.length === 0) {
    return <div className="p-8 text-center text-xs text-[#8e9299]">No conversations yet.</div>;
  }

  return (
    <div className="space-y-1">
      {chats.map((chat) => (
        <button
          key={chat.id}
          onClick={() => onSelectChat(chat.id)}
          className={cn(
            "w-full flex items-start gap-3 p-3 rounded-xl transition-all group",
            currentChatId === chat.id 
              ? "bg-[#ffffff0d] text-white" 
              : "text-[#8e9299] hover:text-white hover:bg-[#ffffff0d]"
          )}
        >
          <MessageSquare className={cn(
            "w-4 h-4 mt-0.5 shrink-0 transition-colors",
            currentChatId === chat.id ? "text-[#ff4e00]" : "text-[#8e9299] group-hover:text-white"
          )} />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium truncate leading-tight mb-1">{chat.title}</p>
            <div className="flex items-center gap-1 text-[10px] opacity-60">
              <Calendar className="w-2.5 h-2.5" />
              <span>{chat.createdAt?.toDate()?.toLocaleDateString()}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
