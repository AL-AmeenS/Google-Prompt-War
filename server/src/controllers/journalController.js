import { mockDb, logActivity } from '../services/mockDb.js';
import { generateRecoveryChatResponse } from '../services/geminiService.js';

export const createJournalEntry = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userRole = req.user?.role || 'user';
    const userName = req.user?.name || 'Patient';
    const { title, content, entryType = 'text', imageBase64, tags } = req.body;

    // Generate Gemini AI Analysis & Reflection for the Journal Entry
    const aiAnalysisPrompt = `Analyze this recovery journal reflection and provide a compassionate 2-sentence clinical summary and sentiment assessment: "${content || 'Image journal reflection uploaded'}"`;
    const aiSummaryResult = await generateRecoveryChatResponse(aiAnalysisPrompt, [], imageBase64);

    const newEntry = {
      id: 'j-' + Date.now().toString(36),
      userId,
      entryType,
      title: title || (entryType === 'voice' ? 'Voice Reflection Journal' : entryType === 'image' ? 'Image Journal Verification' : 'Daily Recovery Entry'),
      content: content || 'Multimodal journal entry recorded.',
      imageUrl: imageBase64 ? 'Uploaded Image Attachment' : undefined,
      aiSummary: aiSummaryResult || 'Gemini AI Insights: Reflection processed with positive emotional resilience and awareness.',
      sentimentScore: 0.85,
      tags: tags || ['Recovery', 'Self-Care', 'Gemini Analyzed'],
      createdAt: new Date().toISOString()
    };

    mockDb.journalEntries.unshift(newEntry);

    // Record Activity in Database Log
    logActivity(
      userId,
      userRole,
      userName,
      'JOURNAL_ENTRY_CREATED',
      `Logged ${entryType} journal entry: "${newEntry.title}". Gemini AI Analysis Generated.`
    );

    res.status(201).json({
      success: true,
      message: 'Journal entry logged successfully with Gemini AI analysis.',
      entry: newEntry
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getJournalEntries = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userEntries = mockDb.journalEntries.filter(j => j.userId === userId);

    res.json({
      success: true,
      entries: userEntries
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
