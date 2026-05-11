import ReactMarkdown from 'react-markdown';
import { Message } from '../../types';
import { cn } from '../../lib/utils';
import { Sparkles, User, Globe, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const isAI = message.sender === 'ai';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full mb-8 gap-4 px-4 md:px-0",
        isAI ? "justify-start" : "justify-end"
      )}
    >
      {isAI && (
        <div className="w-8 h-8 rounded-full bg-[#ff4e001a] flex items-center justify-center shrink-0 border border-[#ff4e0033]">
          <Sparkles className="w-4 h-4 text-[#ff4e00]" />
        </div>
      )}

      <div className={cn(
        "max-w-[85%] md:max-w-2xl px-5 py-3 rounded-2xl text-sm leading-relaxed",
        isAI 
          ? "bg-[#ffffff08] text-[#e0e0e0] border border-[#ffffff10]" 
          : "bg-[#white] text-[#0a0502] font-medium"
      )}>
        {message.type === 'image' && message.imageUrl && (
          <div className="mb-4 rounded-xl overflow-hidden border border-[#ffffff1a] shadow-2xl">
            <img 
              src={message.imageUrl} 
              alt={message.content} 
              className="w-full h-auto object-cover max-h-96" 
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {message.type === 'search' && message.searchQueries && (
          <div className="flex flex-wrap gap-2 mb-3">
            {message.searchQueries.map((query, i) => (
              <span key={i} className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ff4e001a] text-[#ff4e00] text-[10px] font-medium border border-[#ff4e0033]">
                <Globe className="w-2.5 h-2.5" />
                {query}
              </span>
            ))}
          </div>
        )}

        <div className="markdown-body prose prose-invert prose-sm max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>

      {!isAI && (
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 border border-[#00000010]">
          <User className="w-4 h-4 text-[#0a0502]" />
        </div>
      )}
    </motion.div>
  );
}
