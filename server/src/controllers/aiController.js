import { mockDb, logActivity } from '../services/mockDb.js';
import {
  generateStructuredPatientAIAssessment,
  generateStructuredCaregiverAIGuidance,
  generateDailyMoodSummaryReport,
  generateRiskEscalationPlan,
  generateClinicalSessionNote,
  generateMilestoneCelebrationMessage,
  generateRelapsePreventionScript,
  generateFamilyCommunicationLetter
} from '../services/geminiService.js';

// ─── Patient AI Health Assessment ─────────────────────────────────────────────
export const handlePatientAIAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userRole = req.user?.role || 'user';
    const userName = req.user?.name || 'Patient';
    const { prompt, imageBase64 } = req.body;

    if (!prompt && !imageBase64) {
      return res.status(400).json({ success: false, message: 'Please describe your symptoms or attach an image.' });
    }

    const structuredResult = await generateStructuredPatientAIAssessment(prompt || 'Symptom picture uploaded', imageBase64);

    const newAiConv = {
      id: 'aic-' + Date.now().toString(36),
      userId, userRole,
      prompt: prompt || 'Image Upload Symptom Check',
      imageBase64: imageBase64 ? 'Image Attached' : null,
      structuredResult,
      timestamp: new Date().toISOString()
    };
    mockDb.aiConversations.unshift(newAiConv);
    logActivity(userId, userRole, userName, 'PATIENT_AI_ASSESSMENT', `Patient queried AI: "${(prompt || '').substring(0, 50)}...". Severity: ${structuredResult.severityLevel}.`);

    res.json({ success: true, assessment: structuredResult, conversationId: newAiConv.id });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error processing AI assessment.' });
  }
};

// ─── Caregiver General AI Guidance ────────────────────────────────────────────
export const handleCaregiverAIGuidance = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userRole = req.user?.role || 'caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { prompt, patientId, imageBase64 } = req.body;

    if (!prompt && !imageBase64) {
      return res.status(400).json({ success: false, message: 'Please describe the patient situation.' });
    }

    const structuredGuidance = await generateStructuredCaregiverAIGuidance(prompt, imageBase64);

    const newAiConv = {
      id: 'aic-' + Date.now().toString(36),
      userId, userRole, prompt,
      patientId: patientId || 'usr-101',
      structuredResult: structuredGuidance,
      timestamp: new Date().toISOString()
    };
    mockDb.aiConversations.unshift(newAiConv);
    logActivity(userId, userRole, userName, 'CAREGIVER_AI_CONSULTATION', `Caregiver asked AI: "${(prompt || '').substring(0, 50)}..."`);

    res.json({ success: true, guidance: structuredGuidance, conversationId: newAiConv.id });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error processing Caregiver AI guidance.' });
  }
};

// ─── NEW: Daily Patient Mood Summary Report ────────────────────────────────────
export const handleDailyMoodSummary = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientId = 'usr-101', patientName = 'Patient' } = req.body;

    const moodLogs = mockDb.moodLogs.filter(m => m.userId === patientId).slice(-7);
    const report = await generateDailyMoodSummaryReport(patientName, moodLogs);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_MOOD_SUMMARY_GENERATED',
      `Generated daily mood summary report for patient ${patientName}.`);

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NEW: Risk Escalation Advisor ─────────────────────────────────────────────
export const handleRiskEscalation = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientName = 'Patient', riskIndicators = [] } = req.body;

    const plan = await generateRiskEscalationPlan(patientName, riskIndicators);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_RISK_ESCALATION',
      `Risk escalation plan generated for ${patientName}. Risk level: ${plan.riskLevel}.`);

    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NEW: Clinical Session Note Generator ─────────────────────────────────────
export const handleSessionNote = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientName = 'Patient', sessionDetails = '' } = req.body;

    if (!sessionDetails.trim()) {
      return res.status(400).json({ success: false, message: 'Please describe the session details.' });
    }

    const note = await generateClinicalSessionNote(patientName, sessionDetails);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_SESSION_NOTE_CREATED',
      `Clinical session note generated for patient ${patientName}.`);

    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NEW: Milestone Celebration Message ───────────────────────────────────────
export const handleMilestoneCelebration = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientId = 'usr-101', patientName = 'Patient', streakDays = 30 } = req.body;

    const message = await generateMilestoneCelebrationMessage(patientName, streakDays);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_MILESTONE_CELEBRATION',
      `Milestone celebration message generated for ${patientName} — ${streakDays} days.`);

    res.json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NEW: Relapse Prevention Script ───────────────────────────────────────────
export const handleRelapsePreventionScript = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientName = 'Patient', triggers = [] } = req.body;

    const script = await generateRelapsePreventionScript(patientName, triggers);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_PREVENTION_SCRIPT_CREATED',
      `Relapse prevention script created for ${patientName}.`);

    res.json({ success: true, script });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── NEW: Family Communication Letter ─────────────────────────────────────────
export const handleFamilyLetter = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { patientName = 'Patient', progressUpdate = '', caregiverName = 'Your Caregiver' } = req.body;

    if (!progressUpdate.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a progress update for the letter.' });
    }

    const letter = await generateFamilyCommunicationLetter(patientName, progressUpdate, caregiverName || userName);

    logActivity(userId, 'caregiver', userName, 'CAREGIVER_FAMILY_LETTER_GENERATED',
      `Family communication letter generated for ${patientName}'s family.`);

    res.json({ success: true, letter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
