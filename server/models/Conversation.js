import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30
  },
}, { timestamps: true });

export default mongoose.model('Conversation', conversationSchema);
