import { generateChatResponse } from '../services/openaiService.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { extractTextFromFile } from '../services/fileService.js';
import fs from 'fs';

// Create a new conversation
export const createConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const conversation = new Conversation({ title: title || 'New Chat' });
    await conversation.save();
    res.status(201).json(conversation);
  } catch (error) {
    console.error('Create Conversation Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Fetch all conversations
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find().sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Fetch messages for a specific conversation
export const getMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const messages = await Message.find({ conversationId: id }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    console.error('Get Messages Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Handle chat and save messages
export const handleChat = async (req, res) => {
  const { conversationId, messages, message, fileContext } = req.body;

  if (!conversationId) {
    return res.status(400).json({ error: 'conversationId is required' });
  }

  let messagesToSend = [];
  let userMessageText = '';

  if (messages && Array.isArray(messages)) {
    messagesToSend = messages;
    userMessageText = messages[messages.length - 1].content;
  } else if (message) {
    messagesToSend = [{ role: 'user', content: message }];
    userMessageText = message;
  } else {
    return res.status(400).json({ error: 'Either "messages" array or "message" string is required' });
  }

  // Ensure userMessageText is not empty to pass Mongoose validation
  if (!userMessageText || userMessageText.trim() === '') {
    if (fileContext && fileContext.startsWith('[IMAGE_FILE:')) {
      userMessageText = '[Image Uploaded]';
    } else if (fileContext) {
      userMessageText = '[File Attached]';
    } else {
      userMessageText = '[Empty Message]';
    }
  }

  // If there's file context (extracted text), prepend it to the user message
  if (fileContext) {
    const lastMsg = messagesToSend[messagesToSend.length - 1];
    lastMsg.content = `[Context from file: ${fileContext}]\n\nUser Question: ${lastMsg.content}`;
  }

  try {
    // 1. Save user message (original one without context for clean UI)
    const userMsg = new Message({
      conversationId,
      sender: 'user',
      text: userMessageText
    });
    await userMsg.save();

    // 2. Generate AI response
    let aiResponseText;
    if (fileContext && fileContext.startsWith('[IMAGE_FILE:')) {
      aiResponseText = "Hello. It seems like you tried to send an image, but I'm a text-based AI and can't view images. I'm here to chat with you, though. How are you doing today?";
    } else {
      aiResponseText = await generateChatResponse(messagesToSend);
    }

    // 3. Save AI message
    const aiMsg = new Message({
      conversationId,
      sender: 'ai',
      text: aiResponseText
    });
    await aiMsg.save();

    // 4. Update conversation title if it's the first message
    const messageCount = await Message.countDocuments({ conversationId });
    if (messageCount <= 2) {
      const title = userMessageText.substring(0, 30);
      await Conversation.findByIdAndUpdate(conversationId, { title, updatedAt: new Date() });
    } else {
      await Conversation.findByIdAndUpdate(conversationId, { updatedAt: new Date() });
    }

    res.json({ message: aiResponseText });
  } catch (error) {
    console.error('Controller Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Handle file upload and extraction
export const handleFileUpload = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const extractedText = await extractTextFromFile(req.file);
    
    // If it's an image, we handle it differently in the frontend or pass the path
    res.json({ 
      fileName: req.file.originalname,
      extractedText: extractedText,
      fileType: req.file.mimetype,
      path: req.file.path
    });
  } catch (error) {
    console.error('File Upload Error:', error);
    res.status(500).json({ error: 'Failed to process file' });
  }
};

// Explicitly save a message
export const saveMessage = async (req, res) => {
  try {
    const { conversationId, sender, text } = req.body;
    const newMessage = new Message({ conversationId, sender, text });
    await newMessage.save();
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete a conversation and its messages
export const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.deleteMany({ conversationId: id });
    await Conversation.findByIdAndDelete(id);
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Delete Conversation Error:', error);
    res.status(500).json({ error: error.message });
  }
};
