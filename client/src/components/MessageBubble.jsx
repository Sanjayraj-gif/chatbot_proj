import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot, Volume2, VolumeX } from 'lucide-react';
import { clsx } from 'clsx';

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className={clsx(
      "flex w-full mb-6 animate-fade-in",
      isUser ? "justify-end" : "justify-start"
    )}>
      <div className={clsx(
        "flex max-w-[85%] md:max-w-[75%] gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        <div className={clsx(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
          isUser ? "bg-brand-primary text-white" : "bg-gray-200 dark:bg-gray-700 text-brand-textLight dark:text-brand-textDark"
        )}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>
        
        <div className={clsx(
          "p-4 rounded-2xl shadow-sm relative group/bubble",
          isUser 
            ? "bg-brand-primary text-white rounded-tr-none" 
            : "bg-brand-cardLight dark:bg-brand-cardDark text-brand-textLight dark:text-brand-textDark border border-gray-100 dark:border-gray-800 rounded-tl-none"
        )}>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>
              {message.content}
            </ReactMarkdown>
          </div>
          
          <div className={clsx(
            "flex items-center gap-2 mt-2",
            isUser ? "justify-end" : "justify-start"
          )}>
            {!isUser && (
              <button
                onClick={() => speak(message.content)}
                className={clsx(
                  "p-1.5 rounded-lg transition-all duration-200 opacity-0 group-hover/bubble:opacity-100",
                  isSpeaking 
                    ? "bg-brand-primary/20 text-brand-primary opacity-100" 
                    : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
                )}
                title={isSpeaking ? "Stop speaking" : "Read aloud"}
              >
                {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            )}
            <p className="text-[10px] opacity-60">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {message.isError && (
            <p className="text-xs text-red-500 mt-2 font-medium">Error occurred</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
