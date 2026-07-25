import { mockDb, logActivity } from '../services/mockDb.js';
import { generateStructuredPatientAIAssessment, generateStructuredCaregiverAIGuidance } from '../services/geminiService.js';

/**
 * Patient AI Health Assistant (POST /api/ai/patient)
 * Handles symptom inputs: "I have a headache", "I feel anxious", etc.
 */
export const handlePatientAIAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const userRole = req.user?.role || 'user';
    const userName = req.user?.name || 'Patient';
    const { prompt, imageBase64 } = req.body;

    if (!prompt && !imageBase64) {
      return res.status(400).json({ success: false, message: 'Please describe your symptoms or attach an image.' });
    }

    // Generate Structured AI Assessment Result Panel
    const structuredResult = await generateStructuredPatientAIAssessment(prompt || 'Symptom picture uploaded', imageBase64);

    // Save AI Conversation in Database Collection
    const newAiConv = {
      id: 'aic-' + Date.now().toString(36),
      userId,
      userRole,
      prompt: prompt || 'Image Upload Symptom Check',
      imageBase64: imageBase64 ? 'Image Attached' : null,
      structuredResult,
      timestamp: new Date().toISOString()
    };

    mockDb.aiConversations.unshift(newAiConv);

    // Record Activity Log
    logActivity(
      userId,
      userRole,
      userName,
      'PATIENT_AI_ASSESSMENT',
      `Patient queried AI Assistant: "${(prompt || 'Symptom Check').substring(0, 50)}...". Severity: ${structuredResult.severityLevel}.`
    );

    res.json({
      success: true,
      assessment: structuredResult,
      conversationId: newAiConv.id
    });
  } catch (err) {
    console.error('[Patient AI Controller Error]', err);
    res.status(500).json({ success: false, message: 'Error processing AI assessment.' });
  }
};

/**
 * Caregiver AI Assistant (POST /api/ai/caregiver)
 * Caregiver queries Gemini on patient care ("My patient has had a headache for two days...")
 */
export const handleCaregiverAIGuidance = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-caregiver';
    const userRole = req.user?.role || 'caregiver';
    const userName = req.user?.name || 'Caregiver';
    const { prompt, patientId, imageBase64 } = req.body;

    if (!prompt && !imageBase64) {
      return res.status(400).json({ success: false, message: 'Please describe the patient situation for AI guidance.' });
    }

    const structuredGuidance = await generateStructuredCaregiverAIGuidance(prompt, imageBase64);

    const newAiConv = {
      id: 'aic-' + Date.now().toString(36),
      userId,
      userRole,
      prompt,
      patientId: patientId || 'usr-101',
      structuredResult: structuredGuidance,
      timestamp: new Date().toISOString()
    };

    mockDb.aiConversations.unshift(newAiConv);

    logActivity(
      userId,
      userRole,
      userName,
      'CAREGIVER_AI_CONSULTATION',
      `Caregiver asked AI: "${(prompt || 'Care Guidance').substring(0, 50)}..."`
    );

    res.json({
      success: true,
      guidance: structuredGuidance,
      conversationId: newAiConv.id
    });
  } catch (err) {
    console.error('[Caregiver AI Controller Error]', err);
    res.status(500).json({ success: false, message: 'Error processing Caregiver AI guidance.' });
  }
};
