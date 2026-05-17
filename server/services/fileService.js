import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
import mammoth from 'mammoth';
import fs from 'fs';

export const extractTextFromFile = async (file) => {
  const filePath = file.path;
  const fileType = file.mimetype;

  try {
    if (fileType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      return data.text;
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } else if (fileType === 'text/plain') {
      return fs.readFileSync(filePath, 'utf8');
    } else if (fileType.startsWith('image/')) {
      // For images, we return a flag indicating it's an image.
      // Vision models usually take the image bytes or a URL.
      return `[IMAGE_FILE:${filePath}]`;
    }
    return '';
  } catch (error) {
    console.error('Error extracting text:', error);
    throw new Error('Failed to extract text from file');
  } finally {
    // We keep the file for now if we need to send it to an AI API, 
    // but typically we'd delete it after extraction if only text is needed.
  }
};
