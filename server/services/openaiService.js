import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

console.log("API Key loaded:", process.env.OPENAI_API_KEY ? "Yes" : "No");
const apiKey = process.env.OPENAI_API_KEY;
const isGroq = apiKey?.startsWith('gsk_');

const client = new OpenAI({
  apiKey: apiKey,
  baseURL: isGroq ? 'https://api.groq.com/openai/v1' : undefined,
});

export const generateChatResponse = async (messages) => {
  console.log('Generating AI response...', isGroq ? 'Using Groq' : 'Using OpenAI');
  try {
    const response = await client.chat.completions.create({
      model: isGroq ? "llama-3.3-70b-versatile" : "gpt-4o-mini", // Updated to a supported Groq model
      messages: [
        {
          role: "system",
          content: "You are a friendly AI assistant."
        },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('AI API Error Details:', error.response?.data || error.message || error);
    throw new Error('Failed to generate AI response');
  }
};
