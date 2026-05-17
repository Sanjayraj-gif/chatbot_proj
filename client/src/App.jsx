import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import { ChatProvider } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';
import { Menu, X } from 'lucide-react';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <ThemeProvider>
      <ChatProvider>
        <div className="flex h-screen bg-brand-light dark:bg-brand-dark overflow-hidden theme-transition">
          {/* Mobile Overlay */}
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <Sidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(false)} />

          {/* Main Content */}
          <main className="flex-1 flex flex-col relative min-w-0 h-full">
            {/* Header (Mobile) */}
            <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 md:hidden bg-brand-cardLight dark:bg-brand-cardDark">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-lg font-bold bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">AI Assistant</h1>
              <div className="w-10"></div> {/* Spacer */}
            </header>

            <ChatWindow />
            <InputBar />
          </main>
        </div>
      </ChatProvider>
    </ThemeProvider>
  );
}

export default App;
