import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signIn, db } from './lib/firebase';
import { doc, getDocFromServer } from 'firebase/firestore';
import { Shell } from './components/Layout/Shell';
import { ChatView } from './components/Chat/ChatView';
import { LogIn, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  useEffect(() => {
    // Validate connection to Firestore as per instructions
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0502] text-[#fff]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="w-12 h-12 text-[#ff4e00]" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative flex flex-col items-center justify-center h-screen bg-[#0a0502] overflow-hidden">
        {/* Atmospheric background */}
        <div className="absolute inset-0 atmosphere z-0" style={{ 
          background: 'radial-gradient(circle at 50% 30%, #3a1510 0%, transparent 60%), radial-gradient(circle at 10% 80%, #ff4e00 0%, transparent 50%)',
          filter: 'blur(60px)',
          opacity: 0.5
        }} />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center px-6 max-w-md"
        >
          <Sparkles className="w-20 h-20 text-[#ff4e00] mx-auto mb-8" />
          <h1 className="text-5xl font-light tracking-tight text-white mb-4 line-height-[0.9]">OmniChat AI</h1>
          <p className="text-[#a0a0a0] mb-12 text-lg font-light">
            Real-time knowledge, persistent memory, and multi-modal intelligence.
          </p>
          <button 
            onClick={() => signIn()}
            className="flex items-center gap-3 px-8 py-4 bg-white text-[#0a0502] rounded-full font-medium hover:bg-[#ff4e00] hover:text-white transition-all duration-300 shadow-xl"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <Shell 
      user={user} 
      currentChatId={currentChatId} 
      onSelectChat={setCurrentChatId}
    >
      <ChatView chatId={currentChatId} userId={user.uid} />
    </Shell>
  );
}
