import React from 'react';
import { User, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { ChatList } from '../Chat/ChatList';
import { LogOut, Plus, Menu, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ShellProps {
  user: User;
  currentChatId: string | null;
  onSelectChat: (id: string | null) => void;
  children: React.ReactNode;
}

export function Shell({ user, currentChatId, onSelectChat, children }: ShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="flex h-screen bg-[#0a0502] text-[#fff] overflow-hidden font-sans">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 border-r border-[#ffffff1a] bg-[#0a0502] flex flex-col z-50 shrink-0"
          >
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#ff4e00]" />
                <span className="font-medium tracking-tight">OmniChat</span>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="md:hidden">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 mb-4">
              <button 
                onClick={() => onSelectChat(null)}
                className="w-full flex items-center gap-2 justify-center px-4 py-2.5 bg-white text-[#0a0502] rounded-xl hover:bg-[#ff4e00] hover:text-white transition-all text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-2">
              <ChatList 
                userId={user.uid} 
                currentChatId={currentChatId} 
                onSelectChat={onSelectChat} 
              />
            </div>

            <div className="p-4 border-t border-[#ffffff1a]">
              <div className="flex items-center gap-3 mb-4 px-2">
                <img 
                  src={user.photoURL || ''} 
                  alt={user.displayName || ''} 
                  className="w-8 h-8 rounded-full border border-[#ffffff1a]" 
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{user.displayName}</p>
                  <p className="text-[10px] text-[#8e9299] truncate">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={() => signOut(auth)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#8e9299] hover:text-white hover:bg-[#ffffff0d] rounded-lg transition-all"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header (visible on mobile) */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute top-4 left-4 z-40 p-2 bg-[#ffffff1a] rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        
        {children}
      </main>
    </div>
  );
}
