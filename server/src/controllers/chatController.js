import { generateRecoveryChatResponse } from '../services/geminiService.js';
import { logActivity } from '../services/mockDb.js';

export const handleChat = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userRole = req.user?.role || 'user';
    const userName = req.user?.name || 'Patient';
    const { message, history = [], imageBase64 } = req.body;
    
    if (!message && !imageBase64) {
      return res.status(400).json({ success: false, message: 'Message or image required for chat.' });
    }

    const aiResponseText = await generateRecoveryChatResponse(message || 'Analyzing uploaded image...', history, imageBase64);

    // Record Activity in Database Log
    logActivity(
      userId,
      userRole,
      userName,
      'USER_AI_CHAT',
      `User conversed with Gemini AI Recovery Assistant: "${(message || 'Uploaded image analysis').substring(0, 60)}..."`
    );

    res.json({
      success: true,
      reply: aiResponseText,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('[Chat Controller Error]', err);
    res.status(500).json({ success: false, message: 'Error processing AI chat request.' });
  }
};
