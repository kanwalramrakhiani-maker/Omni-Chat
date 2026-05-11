import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Image as ImageIcon, Sparkles, StopCircle, ArrowDown } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface InputAreaProps {
  onSend: (text: string, type: 'text' | 'image') => void;
  disabled?: boolean;
}

export function InputArea({ onSend, disabled }: InputAreaProps) {
  const [input, setInput] = useState('');
  const [isImageMode, setIsImageMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { isListening, toggleListening, isSupported: isVoiceSupported } = useVoiceInput((text) => {
    setInput(prev => (prev + ' ' + text).trim());
  });

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || disabled) return;
    
    onSend(input.trim(), isImageMode ? 'image' : 'text');
    setInput('');
    setIsImageMode(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto w-full px-4 pb-8">
      <div className={cn(
        "relative rounded-3xl transition-all duration-500 border overflow-hidden",
        isImageMode 
          ? "bg-[#ff4e000d] border-[#ff4e0033] shadow-[0_0_20px_rgba(255,78,0,0.1)]" 
          : "bg-[#ffffff08] border-[#ffffff1a] focus-within:border-[#ffffff40]"
      )}>
        {isImageMode && (
          <div className="px-4 py-2 bg-[#ff4e001a] flex items-center gap-2 text-[10px] text-[#ff4e00] font-bold uppercase tracking-widest">
            <ImageIcon className="w-3 h-3" />
            Image Generation Mode
          </div>
        )}

        <div className="flex items-end p-2 gap-2">
          <button
            type="button"
            onClick={() => setIsImageMode(!isImageMode)}
            className={cn(
              "p-3 rounded-2xl transition-all shrink-0",
              isImageMode ? "bg-[#ff4e00] text-white" : "text-[#8e9299] hover:text-white hover:bg-[#ffffff1a]"
            )}
            title={isImageMode ? "Switch to Text" : "Switch to Image Generation"}
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isImageMode ? "Describe the image you want to create..." : "Ask OmniChat anything..."}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 px-2 resize-none max-h-[200px]"
            disabled={disabled}
          />

          <div className="flex items-center gap-2 mb-1 mr-1">
            {isVoiceSupported && (
              <button
                type="button"
                onClick={toggleListening}
                className={cn(
                  "p-2.5 rounded-xl transition-all",
                  isListening 
                    ? "bg-[#ff4e00] text-white animate-pulse" 
                    : "text-[#8e9299] hover:text-white hover:bg-[#ffffff1a]"
                )}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
            
            <button
              type="submit"
              disabled={!input.trim() || disabled}
              className={cn(
                "p-2.5 rounded-xl transition-all shrink-0",
                input.trim() && !disabled
                  ? "bg-white text-[#0a0502] hover:bg-[#ff4e00] hover:text-white"
                  : "bg-[#ffffff0d] text-[#ffffff33] cursor-not-allowed"
              )}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="mt-3 flex items-center justify-center gap-6 text-[10px] text-[#8e9299] font-medium tracking-wide">
        <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI GENERATED</span>
        <span className="flex items-center gap-1 uppercase">Google Search Grounded</span>
        {isListening && <span className="text-[#ff4e00] animate-pulse">LISTENING...</span>}
      </div>
    </form>
  );
}
