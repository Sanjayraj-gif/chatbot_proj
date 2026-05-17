import React from 'react';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { Plus, MessageSquare, Sun, Moon, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { conversations, currentConversationId, createNewChat, selectConversation, deleteConversation } = useChat();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className={clsx(
      "fixed inset-y-0 left-0 z-50 w-64 bg-brand-cardLight dark:bg-brand-cardDark border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 transform md:relative md:translate-x-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex flex-col h-full p-4">
        <button
          onClick={createNewChat}
          className="flex items-center gap-2 w-full p-3 mb-6 border border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 font-medium text-brand-textLight dark:text-brand-textDark"
        >
          <Plus size={20} />
          New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2 mb-4 scrollbar-hide">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">History</p>
          {conversations.length === 0 ? (
            <p className="text-sm text-gray-400 px-2 italic">No chats yet</p>
          ) : (
            conversations.map((chat) => (
              <div key={chat._id} className="group relative">
                <button
                  onClick={() => selectConversation(chat._id)}
                  className={clsx(
                    "flex items-center gap-3 w-full p-3 rounded-xl text-left transition-all duration-200",
                    currentConversationId === chat._id
                      ? "bg-brand-primary/10 text-brand-primary"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <MessageSquare size={18} className={currentConversationId === chat._id ? "text-brand-primary" : "text-gray-400"} />
                  <span className="flex-1 truncate text-sm pr-6">{chat.title}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(chat._id);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  title="Delete conversation"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-2">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 w-full p-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
