import { mockDb } from '../services/mockDb.js';

export const getDashboardOverview = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const profile = mockDb.profiles.find(p => p.userId === userId) || mockDb.profiles[0];
    const userMoods = mockDb.moodLogs.filter(m => m.userId === userId).slice(-7);
    const userJournals = mockDb.journalEntries.filter(j => j.userId === userId).slice(-3);
    const latestRisk = mockDb.riskAssessments.filter(r => r.userId === userId).pop() || {
      riskScore: 24,
      riskLevel: 'Low',
      recommendedAction: 'Great job staying consistent with morning breathwork!'
    };

    res.json({
      success: true,
      user: req.user,
      streakDays: profile.streakDays,
      sobrietyStartDate: profile.sobrietyStartDate,
      primaryAddictionType: profile.primaryAddictionType,
      latestRisk,
      moodHistory: userMoods,
      recentJournals: userJournals
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/dashboard/patient
 */
export const getPatientDashboard = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const user = mockDb.users.find(u => u.id === userId) || mockDb.users[0];
    const profile = mockDb.profiles.find(p => p.userId === userId) || mockDb.profiles[0];

    const caregiverId = user.caregiverId || 'usr-caregiver';
    const caregiverUser = mockDb.users.find(u => u.id === caregiverId) || mockDb.users.find(u => u.role === 'caregiver');

    const caregiverProfile = caregiverUser ? {
      id: caregiverUser.id,
      name: caregiverUser.name,
      email: caregiverUser.email,
      avatar: caregiverUser.avatar,
      phone: caregiverUser.phone || '+1 (555) 234-5678',
      qualification: caregiverUser.qualification || 'M.Sc. Clinical Psychology, Certified SUD Specialist',
      specialization: caregiverUser.specialization || 'Addiction Recovery & CBT Grounding',
      experience: caregiverUser.experience || '8+ Years Clinical Practice',
      availabilityStatus: caregiverUser.availabilityStatus || 'Available Now',
      lastActiveTime: caregiverUser.lastActiveTime || 'Active 2 mins ago'
    } : null;

    const myAiAssessments = mockDb.aiConversations.filter(a => a.userId === userId);
    const activeInterventions = mockDb.interventions.filter(i => i.patientId === userId);
    const recentActivities = mockDb.activityLogs.filter(a => a.userId === userId).slice(0, 10);
    const latestRisk = mockDb.riskAssessments.filter(r => r.userId === userId).pop() || { riskScore: 28, riskLevel: 'Low' };

    res.json({
      success: true,
      patient: user,
      streakDays: profile.streakDays,
      sobrietyStartDate: profile.sobrietyStartDate,
      primaryAddictionType: profile.primaryAddictionType,
      caregiver: caregiverProfile,
      aiAssessments: myAiAssessments,
      interventions: activeInterventions,
      recentActivities,
      latestRisk
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/dashboard/caregiver
 */
export const getCaregiverDashboard = async (req, res) => {
  try {
    const caregiverId = req.user?.id || 'usr-caregiver';
    const caregiver = mockDb.users.find(u => u.id === caregiverId) || mockDb.users.find(u => u.role === 'caregiver');

    const assignedPatients = mockDb.users.filter(u => u.role === 'user' && (u.caregiverId === caregiverId || caregiverId === 'usr-caregiver'));

    const patientDetails = assignedPatients.map(p => {
      const profile = mockDb.profiles.find(pr => pr.userId === p.id) || {};
      const latestRisk = mockDb.riskAssessments.filter(r => r.userId === p.id).pop() || { riskScore: 28, riskLevel: 'Low' };
      const aiAssessments = mockDb.aiConversations.filter(a => a.userId === p.id);
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        avatar: p.avatar,
        streakDays: profile.streakDays || 1,
        primaryAddictionType: profile.primaryAddictionType || 'General Recovery',
        latestRisk,
        aiAssessmentHistory: aiAssessments
      };
    });

    const recentMessages = mockDb.messages.filter(m => m.receiverId === caregiverId || m.senderId === caregiverId).slice(0, 10);

    res.json({
      success: true,
      caregiver,
      assignedPatients: patientDetails,
      recentMessages,
      totalAssignedPatients: assignedPatients.length
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
