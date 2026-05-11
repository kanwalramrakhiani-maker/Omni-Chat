import { useEffect, useState, useRef } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, Timestamp } from '../../lib/firebase';
import { Message, Chat } from '../../types';
import { MessageItem } from './MessageItem';
import { InputArea } from './InputArea';
import { generateChatResponse, generateImage } from '../../lib/gemini';
import { Sparkles, Globe, Ghost } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface ChatViewProps {
  chatId: string | null;
  userId: string;
}

export function ChatView({ chatId, userId }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAiResponding, setIsAiResponding] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgData);
      scrollToBottom();
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `chats/${chatId}/messages`);
    });

    return unsubscribe;
  }, [chatId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (text: string, type: 'text' | 'image') => {
    let activeChatId = chatId;

    try {
      setLoading(true);

      // 1. Create chat if it doesn't exist
      if (!activeChatId) {
        const newChatRef = doc(collection(db, 'chats'));
        activeChatId = newChatRef.id;
        
        await setDoc(newChatRef, {
          title: text.slice(0, 40) + (text.length > 40 ? '...' : ''),
          userId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // 2. Add User Message to Firestore
      const userMessage: Partial<Message> = {
        content: text,
        sender: 'user',
        timestamp: serverTimestamp(),
        type: 'text'
      };
      await addDoc(collection(db, 'chats', activeChatId, 'messages'), userMessage);

      // 3. AI Response
      setIsAiResponding(true);
      
      if (type === 'image') {
        const imageUrl = await generateImage(text);
        const aiMessage: Partial<Message> = {
          content: `Here is the image I generated for: "${text}"`,
          sender: 'ai',
          timestamp: serverTimestamp(),
          type: 'image',
          imageUrl
        };
        await addDoc(collection(db, 'chats', activeChatId, 'messages'), aiMessage);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ff4e00', '#ffffff', '#ffd700']
        });
      } else {
        // Normal chat with web search
        const history = messages.slice(-10).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: m.content
        }));

        const responseText = await generateChatResponse(text, history);
        
        const aiMessage: Partial<Message> = {
          content: responseText,
          sender: 'ai',
          timestamp: serverTimestamp(),
          type: 'text'
        };
        await addDoc(collection(db, 'chats', activeChatId, 'messages'), aiMessage);
      }

      // Update chat updatedAt
      await updateDoc(doc(db, 'chats', activeChatId), {
        updatedAt: serverTimestamp()
      });

    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setLoading(false);
      setIsAiResponding(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0a0502]">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 atmosphere z-0" style={{ 
        background: 'radial-gradient(circle at 50% 0%, #1a1005 0%, transparent 50%)',
        filter: 'blur(100px)',
        opacity: 0.3,
        pointerEvents: 'none'
      }} />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto relative z-10 custom-scrollbar mt-12 md:mt-0">
        <div className="max-w-4xl mx-auto py-12 px-4">
          <AnimatePresence>
            {messages.length === 0 && !loading && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-[#ff4e001a] flex items-center justify-center mb-6 border border-[#ff4e0033]">
                  <Sparkles className="w-10 h-10 text-[#ff4e00]" />
                </div>
                <h2 className="text-3xl font-light text-white mb-2 tracking-tight">How can I help you today?</h2>
                <p className="text-[#8e9299] text-sm max-w-sm">
                  I can generate images, search the web in real-time, and remember our past conversations.
                </p>
              </motion.div>
            )}

            {messages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}

            {isAiResponding && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4 px-4 md:px-0 mb-8"
              >
                <div className="w-8 h-8 rounded-full bg-[#ff4e001a] flex items-center justify-center shrink-0 border border-[#ff4e0033] animate-pulse">
                  <Sparkles className="w-4 h-4 text-[#ff4e00]" />
                </div>
                <div className="bg-[#ffffff08] px-5 py-4 rounded-2xl border border-[#ffffff10] flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-[#ff4e00] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#ff4e00] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-[#ff4e00] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="relative z-20 bg-gradient-to-t from-[#0a0502] via-[#0a0502] to-transparent pt-10">
        <InputArea onSend={handleSendMessage} disabled={isAiResponding} />
      </div>
    </div>
  );
}
