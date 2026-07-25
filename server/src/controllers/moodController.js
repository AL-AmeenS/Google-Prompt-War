import { mockDb } from '../services/mockDb.js';
import { analyzeRiskWithGemini } from '../services/geminiService.js';

export const logMood = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const { moodRating, cravingLevel, stressLevel, emotionTags, triggerNote } = req.body;

    const newLog = {
      id: 'm-' + Date.now().toString(36),
      userId,
      moodRating: Number(moodRating) || 7,
      cravingLevel: Number(cravingLevel) || 3,
      stressLevel: Number(stressLevel) || 4,
      emotionTags: emotionTags || ['Calm'],
      triggerNote: triggerNote || '',
      recordedAt: new Date().toISOString()
    };

    mockDb.moodLogs.push(newLog);

    // Auto update risk score when mood logged
    const userLogs = mockDb.moodLogs.filter(m => m.userId === userId).slice(-7);
    const updatedRisk = await analyzeRiskWithGemini(userLogs);

    mockDb.riskAssessments.push({
      id: 'risk-' + Date.now().toString(36),
      userId,
      riskScore: updatedRisk.riskScore,
      riskLevel: updatedRisk.riskLevel,
      triggersIdentified: updatedRisk.triggersIdentified,
      recommendedAction: updatedRisk.recommendedAction,
      assessedAt: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: 'Mood & Craving log saved successfully',
      log: newLog,
      latestRisk: updatedRisk
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMoodHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userMoods = mockDb.moodLogs.filter(m => m.userId === userId);

    res.json({
      success: true,
      moodLogs: userMoods
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
