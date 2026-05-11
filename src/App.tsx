import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ChatView } from './components/Chat/ChatView';

export default function App() {
  return (
    <div className="flex h-screen bg-[#0a0502] text-[#fff] overflow-hidden font-sans">
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Simple Header */}
        <header className="absolute top-0 left-0 right-0 z-40 p-6 flex items-center justify-between border-b border-[#ffffff10] bg-[#0a0502]/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#ff4e00]" />
            <h1 className="font-medium tracking-tight text-lg">OmniChat AI</h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[10px] text-[#8e9299] uppercase tracking-widest">
            <span>Voice Ready</span>
            <span className="w-1 h-1 bg-[#ff4e00] rounded-full" />
            <span>Image Generation</span>
            <span className="w-1 h-1 bg-[#ff4e00] rounded-full" />
            <span>Web Search</span>
          </div>
        </header>
        
        <ChatView />
      </main>
    </div>
  );
}
