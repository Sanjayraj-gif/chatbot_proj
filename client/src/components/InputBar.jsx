import React, { useState, useRef, useEffect } from 'react';
import { Send, Command, Paperclip, Mic, X, MicOff, Loader2 } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { clsx } from 'clsx';

const InputBar = () => {
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const { sendMessage, isLoading, handleFileUpload, uploadedFile, setUploadedFile, uploadProgress } = useChat();
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Web Speech API
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setInputMessage(prev => {
            const space = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
            return prev + space + finalTranscript;
          });
          setVoiceTranscript('');
        } else {
          setVoiceTranscript(interimTranscript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setVoiceTranscript('Error: ' + event.error);
        setTimeout(() => setVoiceTranscript(''), 2000);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setVoiceTranscript('');
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Your browser does not support speech recognition. Please use Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setVoiceTranscript('');
      } catch (error) {
        console.error("Speech recognition error:", error);
      }
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if ((inputMessage.trim() || uploadedFile) && !isLoading) {
      sendMessage(inputMessage);
      setInputMessage('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputMessage, voiceTranscript]);

  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-brand-light dark:from-brand-dark via-brand-light dark:via-brand-dark to-transparent">
      <div className="max-w-4xl mx-auto mb-2 flex flex-wrap gap-2 items-center">
        {isListening && (
          <div className="flex items-center gap-3 bg-red-500/10 text-red-500 px-4 py-2 rounded-full text-sm font-medium border border-red-500/20 animate-in fade-in slide-in-from-bottom-2">
            <Mic size={16} className="animate-pulse" />
            <span className="flex items-center gap-1">
              {voiceTranscript || "Listening"}
              <div className="flex gap-0.5 items-center ml-2">
                <div className="w-1 h-3 bg-red-500 rounded-full animate-[bounce_1s_infinite_0ms]"></div>
                <div className="w-1 h-4 bg-red-500 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
                <div className="w-1 h-2 bg-red-500 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
              </div>
            </span>
          </div>
        )}
        {uploadedFile && (
          <div className="flex items-center gap-2 bg-brand-primary/10 text-brand-primary px-3 py-1.5 rounded-full text-xs font-medium border border-brand-primary/20 animate-in fade-in slide-in-from-bottom-2">
            <Paperclip size={14} />
            <span className="truncate max-w-[150px]">{uploadedFile.fileName}</span>
            <button 
              onClick={() => setUploadedFile(null)}
              className="hover:bg-brand-primary/20 rounded-full p-0.5 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-700">
            <Loader2 size={14} className="animate-spin text-brand-primary" />
            <span>Uploading {uploadProgress}%</span>
          </div>
        )}
      </div>

      <form 
        onSubmit={handleSubmit}
        className="max-w-4xl mx-auto relative group"
      >
        <div className="absolute left-3 bottom-3 flex items-center gap-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl text-gray-400 hover:text-brand-primary hover:bg-brand-primary/10 transition-all duration-200"
            title="Upload file"
          >
            <Paperclip size={20} />
          </button>
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.docx,.txt,image/*"
          />
          <button
            type="button"
            onClick={toggleListening}
            className={clsx(
              "p-2 rounded-xl transition-all duration-300 transform",
              isListening 
                ? "bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)] scale-110" 
                : "text-gray-400 hover:text-brand-primary hover:bg-brand-primary/10 hover:scale-110 hover:shadow-lg"
            )}
            title={isListening ? "Stop listening" : "Voice input"}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
        </div>

        <textarea
          ref={textareaRef}
          rows="1"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening..." : "Ask anything..."}
          disabled={isLoading}
          className="w-full p-4 pl-24 pr-14 rounded-2xl bg-brand-cardLight dark:bg-brand-cardDark border border-gray-200 dark:border-gray-800 focus:border-brand-primary dark:focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 outline-none transition-all duration-200 text-brand-textLight dark:text-brand-textDark shadow-lg resize-none disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={(!inputMessage.trim() && !uploadedFile) || isLoading}
          className="absolute right-3 bottom-3 p-2 rounded-xl bg-brand-primary text-white hover:bg-brand-primary/90 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-md hover:scale-105 active:scale-95"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </form>
      <p className="text-[10px] text-center mt-2 text-gray-500">
        AI Assistant can analyze documents and images. Voice input available.
      </p>
    </div>
  );
};

export default InputBar;
