import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ChatContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      setError(null);
      const response = await axios.get(`${API_URL}/conversations`);
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setError('Could not connect to the server. Please check if the backend and database are running.');
    }
  };

  const createNewChat = async () => {
    try {
      const response = await axios.post(`${API_URL}/conversations`, { title: 'New Conversation' });
      const newChat = response.data;
      setConversations([newChat, ...conversations]);
      setCurrentConversationId(newChat._id);
      setMessages([]);
    } catch (error) {
      console.error('Error creating new chat:', error);
    }
  };

  const selectConversation = async (id) => {
    try {
      setCurrentConversationId(id);
      const response = await axios.get(`${API_URL}/conversations/${id}`);
      const formattedMessages = response.data.map(msg => ({
        role: msg.sender === 'ai' ? 'assistant' : 'user',
        content: msg.text,
        timestamp: msg.timestamp
      }));
      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error selecting conversation:', error);
    }
  };

  const deleteConversation = async (id) => {
    try {
      await axios.delete(`${API_URL}/conversations/${id}`);
      setConversations(prev => prev.filter(chat => chat._id !== id));
      if (currentConversationId === id) {
        setCurrentConversationId(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadProgress(10);
      const response = await axios.post(`${API_URL}/upload`, formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });
      setUploadedFile(response.data);
      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 1000);
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadProgress(0);
      alert('Failed to upload file');
    }
  };

  const sendMessage = async (content) => {
    if (!content.trim() && !uploadedFile) return;

    let chatId = currentConversationId;
    
    if (!chatId) {
      try {
        const response = await axios.post(`${API_URL}/conversations`, { 
          title: content.substring(0, 30) || (uploadedFile ? uploadedFile.fileName : 'New Chat')
        });
        const newChat = response.data;
        setConversations([newChat, ...conversations]);
        setCurrentConversationId(newChat._id);
        chatId = newChat._id;
      } catch (error) {
        console.error('Error creating conversation during send:', error);
        return;
      }
    }

    const userMessage = { role: 'user', content, timestamp: new Date().toISOString() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        conversationId: chatId,
        messages: updatedMessages.map(({ role, content }) => ({ role, content })),
        fileContext: uploadedFile ? uploadedFile.extractedText : null
      });

      const aiMessage = { 
        role: 'assistant', 
        content: response.data.message, 
        timestamp: new Date().toISOString() 
      };

      setMessages([...updatedMessages, aiMessage]);
      setUploadedFile(null); // Clear file after sending
      fetchConversations();
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please check your connection or API key.', 
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatContext.Provider value={{
      conversations,
      currentConversationId,
      messages,
      isLoading,
      uploadedFile,
      setUploadedFile,
      uploadProgress,
      createNewChat,
      selectConversation,
      deleteConversation,
      sendMessage,
      handleFileUpload,
      error,
      setError
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
