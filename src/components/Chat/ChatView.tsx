import { useState, useRef } from 'react';
import { Message } from '../../types';
import { MessageItem } from './MessageItem';
import { InputArea } from './InputArea';
import { generateChatResponse, generateImage } from '../../lib/gemini';
import { Sparkles, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

export function ChatView() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiResponding, setIsAiResponding] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (text: string, type: 'text' | 'image') => {
    try {
      // 1. Add User Message
      const userMessage: Message = {
        id: crypto.randomUUID(),
        content: text,
        sender: 'user',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, userMessage]);
      setTimeout(scrollToBottom, 50);

      // 2. AI Response
      setIsAiResponding(true);
      
      if (type === 'image') {
        const imageUrl = await generateImage(text);
        const aiMessage: Message = {
          id: crypto.randomUUID(),
          content: `Here is the image I generated for: "${text}"`,
          sender: 'ai',
          timestamp: new Date(),
          type: 'image',
          imageUrl
        };
        setMessages(prev => [...prev, aiMessage]);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ff4e00', '#ffffff', '#ffd700']
        });
      } else {
        const history = messages.slice(-10).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: m.content
        }));

        const responseText = await generateChatResponse(text, history);
        
        const aiMessage: Message = {
          id: crypto.randomUUID(),
          content: responseText,
          sender: 'ai',
          timestamp: new Date(),
          type: 'text'
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        content: "I'm sorry, I encountered an error. Please try again.",
        sender: 'ai',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsAiResponding(false);
      setTimeout(scrollToBottom, 50);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0a0502] relative">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 atmosphere z-0" style={{ 
        background: 'radial-gradient(circle at 50% 0%, #1a1005 0%, transparent 50%)',
        filter: 'blur(100px)',
        opacity: 0.3,
        pointerEvents: 'none'
      }} />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto relative z-10 custom-scrollbar mt-20">
        <div className="max-w-4xl mx-auto py-12 px-4">
          <AnimatePresence>
            {messages.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-[#ff4e001a] flex items-center justify-center mb-6 border border-[#ff4e0033]">
                  <Sparkles className="w-10 h-10 text-[#ff4e00]" />
                </div>
                <h2 className="text-3xl font-light text-white mb-2 tracking-tight">How can I help you today?</h2>
                <p className="text-[#8e9299] text-sm max-w-sm mb-8">
                  I can generate images, search the web, and answer any questions you have.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-xl w-full">
                  {[
                    "Generate an image of a cybernetic forest",
                    "What's the latest news in space exploration?",
                    "Explain quantum computing like I'm five",
                    "Write a poem about a lonely AI"
                  ].map((suggestion, i) => (
                    <button 
                      key={i}
                      onClick={() => handleSendMessage(suggestion, 'text')}
                      className="text-left px-4 py-3 rounded-xl bg-[#ffffff05] border border-[#ffffff10] hover:bg-[#ffffff0d] hover:border-[#ffffff20] transition-all text-xs text-[#a0a0a0]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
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

      {/* Input Area and Clear Button */}
      <div className="relative z-20 bg-gradient-to-t from-[#0a0502] via-[#0a0502] to-transparent pt-10">
        {messages.length > 0 && (
          <button 
            onClick={clearChat}
            className="absolute top-0 right-4 md:right-1/2 md:translate-x-[450px] p-2 text-[#8e9299] hover:text-white transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <InputArea onSend={handleSendMessage} disabled={isAiResponding} />
      </div>
    </div>
  );
}
