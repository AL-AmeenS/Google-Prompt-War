import { mockDb } from '../services/mockDb.js';
import { analyzeRiskWithGemini } from '../services/geminiService.js';

export const getRiskAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userLogs = mockDb.moodLogs.filter(m => m.userId === userId);

    const assessment = await analyzeRiskWithGemini(userLogs);

    res.json({
      success: true,
      assessment,
      assessedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
