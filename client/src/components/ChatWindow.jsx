import React, { useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import MessageBubble from './MessageBubble';
import { Sparkles } from 'lucide-react';

const ChatWindow = () => {
  const { messages, isLoading } = useChat();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-brand-light dark:bg-brand-dark">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 space-y-4"
      >
        {useChat().error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-sm mb-4 flex items-center gap-3">
            <span className="flex-1">{useChat().error}</span>
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-16 h-16 rounded-3xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-6 animate-bounce">
              <Sparkles size={32} />
            </div>
            <h2 className="text-2xl font-bold text-brand-textLight dark:text-brand-textDark mb-2">How can I help you today?</h2>
            <p className="text-gray-500 max-w-md">Start a new conversation or choose from your history to begin.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <MessageBubble key={index} message={msg} />
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start mb-6 animate-pulse">
            <div className="flex gap-3 items-center bg-brand-cardLight dark:bg-brand-cardDark p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce"></div>
              </div>
              <span className="text-xs text-gray-500 font-medium">Thinking...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
