import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { 
  handleChat, 
  createConversation, 
  getConversations, 
  getMessages, 
  saveMessage,
  deleteConversation,
  handleFileUpload
} from '../controllers/chatController.js';

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Chat processing
router.post('/chat', handleChat);

// Conversation management
router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getMessages);
router.delete('/conversations/:id', deleteConversation);

// File Upload
router.post('/upload', upload.single('file'), handleFileUpload);

// Manual message saving
router.post('/messages', saveMessage);

export default router;
