import { mockDb, logActivity } from '../services/mockDb.js';
import { generateCaregiverPatientSolution } from '../services/geminiService.js';

// Get all patients linked to this caregiver
export const getPatientsOverview = async (req, res) => {
  try {
    const caregiverId = req.user?.id || 'usr-caregiver';

    // Fetch patients assigned to this caregiver (or all patients if default demo caregiver)
    const myPatients = mockDb.users.filter(u => u.role === 'user' && (u.caregiverId === caregiverId || !u.caregiverId || caregiverId === 'usr-caregiver'));

    const enriched = myPatients.map(p => {
      const profile = mockDb.profiles.find(pr => pr.userId === p.id) || { primaryAddictionType: 'General Recovery Support', streakDays: 252 };
      const latestRisk = mockDb.riskAssessments.filter(r => r.userId === p.id).pop() || { riskScore: 28, riskLevel: 'Low', recommendedAction: 'Maintain current recovery routines.' };
      const activeInterventions = mockDb.interventions.filter(i => i.patientId === p.id);
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        avatar: p.avatar,
        streakDays: profile.streakDays || 1,
        sobrietyStartDate: profile.sobrietyStartDate || '2025-11-15',
        primaryAddictionType: profile.primaryAddictionType || 'General Recovery Support',
        consentGranted: true,
        latestRisk,
        activeInterventions
      };
    });

    res.json({ success: true, patients: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Caregiver adds a new patient user
export const addPatient = async (req, res) => {
  try {
    const caregiverId = req.user?.id || 'usr-caregiver';
    const caregiverName = req.user?.name || 'Caregiver';
    const { name, email, password = 'password123', primaryAddictionType = 'General Recovery Support' } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Patient name and email are required.' });
    }

    if (mockDb.users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    const newPatient = {
      id: 'usr-' + Date.now().toString(36),
      name,
      email,
      passwordHash: password,
      role: 'user',
      caregiverId,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250`,
      emergencyContacts: [{ name: caregiverName, relation: 'Primary Caregiver', phone: '+1 (555) 234-5678' }],
      createdAt: new Date().toISOString()
    };

    mockDb.users.push(newPatient);
    mockDb.profiles.push({
      userId: newPatient.id,
      primaryAddictionType,
      sobrietyStartDate: new Date().toISOString().split('T')[0],
      streakDays: 1
    });

    logActivity(caregiverId, 'caregiver', caregiverName, 'CAREGIVER_ADDED_PATIENT',
      `Caregiver added new patient account: ${name} (${email})`);

    res.status(201).json({
      success: true,
      message: `Patient ${name} added successfully! Credentials: Email: ${email} / Password: ${password}`,
      patient: newPatient
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Consult Gemini AI based on selected patient and apply solution
export const consultAIAndApplySolution = async (req, res) => {
  try {
    const caregiverId = req.user?.id || 'usr-caregiver';
    const caregiverName = req.user?.name || 'Caregiver';
    const { patientId = 'usr-101', patientProblem } = req.body;

    if (!patientProblem?.trim()) {
      return res.status(400).json({ success: false, message: 'Please describe the patient problem.' });
    }

    const targetPatient = mockDb.users.find(u => u.id === patientId) || { name: 'Patient' };

    // Ask Gemini AI tailored to patient context
    const aiResult = await generateCaregiverPatientSolution(
      `Patient Name: ${targetPatient.name}. Problem Reported by Caregiver: "${patientProblem}"`
    );

    const intervention = {
      id: 'itv-' + Date.now().toString(36),
      patientId,
      caregiverId,
      caregiverName,
      patientName: targetPatient.name,
      patientProblem,
      aiSolution: aiResult.aiSolution,
      actionSteps: aiResult.actionSteps || [],
      soothingMessage: aiResult.soothingMessage,
      status: 'assigned',
      assignedAt: new Date().toISOString()
    };

    mockDb.interventions.unshift(intervention);

    logActivity(caregiverId, 'caregiver', caregiverName, 'CAREGIVER_AI_SOLUTION_APPLIED',
      `Consulted Gemini AI for patient ${targetPatient.name} and applied solution: "${patientProblem.substring(0, 50)}..."`);

    res.status(201).json({
      success: true,
      message: `Gemini AI Solution generated for ${targetPatient.name} and applied to their plan!`,
      intervention
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get interventions for the logged-in patient
export const getPatientInterventions = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const interventions = mockDb.interventions.filter(i => i.patientId === userId);
    res.json({ success: true, interventions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Patient marks intervention as completed
export const completeIntervention = async (req, res) => {
  try {
    const { interventionId } = req.params;
    const userId = req.user?.id || 'usr-101';
    const userName = req.user?.name || 'Patient';

    const item = mockDb.interventions.find(i => i.id === interventionId);
    if (item) {
      item.status = 'completed';
      item.completedAt = new Date().toISOString();
    }

    logActivity(userId, 'user', userName, 'PATIENT_COMPLETED_CARE_PLAN',
      `Completed caregiver AI action plan (ID: ${interventionId})`);

    res.json({ success: true, message: 'Action plan marked as completed!', intervention: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const sendCheckInMessage = async (req, res) => {
  try {
    const caregiverId = req.user?.id || 'usr-caregiver';
    const caregiverName = req.user?.name || 'Caregiver';
    const { message } = req.body;

    logActivity(caregiverId, 'caregiver', caregiverName, 'CAREGIVER_CHECKIN_SENT',
      `Sent check-in message: "${(message || '').substring(0, 80)}"`);

    res.json({ success: true, message: 'Check-in delivered to patient.', deliveredAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
