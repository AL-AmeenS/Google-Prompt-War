import express from 'express';
import { logMood, getMoodHistory } from '../controllers/moodController.js';
import { createJournalEntry, getJournalEntries } from '../controllers/journalController.js';
import { getPatientsOverview, sendCheckInMessage, consultAIAndApplySolution, addPatient, getPatientInterventions, completeIntervention } from '../controllers/caregiverController.js';
import {
  handlePatientAIAssessment,
  handleCaregiverAIGuidance,
  handleDailyMoodSummary,
  handleRiskEscalation,
  handleSessionNote,
  handleMilestoneCelebration,
  handleRelapsePreventionScript,
  handleFamilyLetter
} from '../controllers/aiController.js';
import { sendMessage, getMessages } from '../controllers/messageController.js';
import { getActivityLogs, getAllUsers, updateUserRole, getAdminStats } from '../controllers/adminController.js';
import { getResources, generateLesson } from '../controllers/educationController.js';
import { getRiskAssessment } from '../controllers/riskController.js';
import { getDashboardOverview, getPatientDashboard, getCaregiverDashboard } from '../controllers/dashboardController.js';
import { authenticateJwt } from '../middleware/authMiddleware.js';

export const moodRoutes = express.Router();
moodRoutes.post('/', authenticateJwt, logMood);
moodRoutes.get('/history', authenticateJwt, getMoodHistory);

export const journalRoutes = express.Router();
journalRoutes.post('/', authenticateJwt, createJournalEntry);
journalRoutes.get('/history', authenticateJwt, getJournalEntries);

export const caregiverRoutes = express.Router();
caregiverRoutes.get('/patients', authenticateJwt, getPatientsOverview);
caregiverRoutes.post('/add-patient', authenticateJwt, addPatient);
caregiverRoutes.post('/check-in', authenticateJwt, sendCheckInMessage);
caregiverRoutes.post('/consult-ai', authenticateJwt, consultAIAndApplySolution);
caregiverRoutes.get('/patient-interventions', authenticateJwt, getPatientInterventions);
caregiverRoutes.put('/interventions/:interventionId/complete', authenticateJwt, completeIntervention);

export const messageRoutes = express.Router();
messageRoutes.post('/', authenticateJwt, sendMessage);
messageRoutes.get('/:conversationId', authenticateJwt, getMessages);

// ─── AI Routes — Patient + 6 New Caregiver AI Tools ──────────────────────────
export const aiRoutes = express.Router();
aiRoutes.post('/patient', authenticateJwt, handlePatientAIAssessment);
aiRoutes.post('/caregiver', authenticateJwt, handleCaregiverAIGuidance);
aiRoutes.post('/caregiver/mood-summary', authenticateJwt, handleDailyMoodSummary);
aiRoutes.post('/caregiver/risk-escalation', authenticateJwt, handleRiskEscalation);
aiRoutes.post('/caregiver/session-note', authenticateJwt, handleSessionNote);
aiRoutes.post('/caregiver/milestone', authenticateJwt, handleMilestoneCelebration);
aiRoutes.post('/caregiver/prevention-script', authenticateJwt, handleRelapsePreventionScript);
aiRoutes.post('/caregiver/family-letter', authenticateJwt, handleFamilyLetter);

export const adminRoutes = express.Router();
adminRoutes.get('/stats', authenticateJwt, getAdminStats);
adminRoutes.get('/activity-logs', authenticateJwt, getActivityLogs);
adminRoutes.get('/users', authenticateJwt, getAllUsers);
adminRoutes.put('/users/:userId/role', authenticateJwt, updateUserRole);

export const educationRoutes = express.Router();
educationRoutes.get('/', getResources);
educationRoutes.post('/generate', authenticateJwt, generateLesson);

export const riskRoutes = express.Router();
riskRoutes.get('/assess', authenticateJwt, getRiskAssessment);

export const dashboardRoutes = express.Router();
dashboardRoutes.get('/', authenticateJwt, getDashboardOverview);
dashboardRoutes.get('/patient', authenticateJwt, getPatientDashboard);
dashboardRoutes.get('/caregiver', authenticateJwt, getCaregiverDashboard);
