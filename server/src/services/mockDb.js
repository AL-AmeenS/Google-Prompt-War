// RecoveryAI — Stateful In-Memory Database with Extended Collections

export const mockDb = {
  users: [
    {
      id: 'usr-101',
      name: 'Alex Morgan',
      email: 'alex@recoveryai.org',
      passwordHash: 'demo',
      role: 'user',
      caregiverId: 'usr-caregiver',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      emergencyContacts: [
        { name: 'Sarah Morgan', relation: 'Sister / Primary Caregiver', phone: '+1 (555) 234-5678' }
      ],
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
    },
    {
      id: 'usr-102',
      name: 'Jordan Lee',
      email: 'jordan@recoveryai.org',
      passwordHash: 'demo',
      role: 'user',
      caregiverId: 'usr-caregiver',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
      emergencyContacts: [],
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
    },
    {
      id: 'usr-caregiver',
      name: 'Sarah Morgan',
      email: 'caregiver@recoveryai.org',
      passwordHash: 'demo',
      role: 'caregiver',
      qualification: 'M.Sc. Clinical Psychology, Certified SUD Specialist',
      specialization: 'Addiction Recovery & Trauma-Informed CBT',
      experience: '8+ Years Clinical Practice',
      phone: '+1 (555) 234-5678',
      availabilityStatus: 'Available Now',
      lastActiveTime: 'Active 2 mins ago',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
      emergencyContacts: [],
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
    },
    {
      id: 'usr-admin',
      name: 'Admin Controller',
      email: 'admin@recoveryai.org',
      passwordHash: 'demo',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=250',
      emergencyContacts: [],
      createdAt: new Date(Date.now() - 86400000 * 90).toISOString()
    }
  ],

  assignments: [
    { id: 'asgn-1', caregiverId: 'usr-caregiver', patientId: 'usr-101', assignedAt: new Date().toISOString() },
    { id: 'asgn-2', caregiverId: 'usr-caregiver', patientId: 'usr-102', assignedAt: new Date().toISOString() }
  ],

  // Real-time Chat Messages Collection (Patient <-> Caregiver)
  messages: [
    {
      id: 'msg-1',
      conversationId: 'usr-101_usr-caregiver',
      senderId: 'usr-caregiver',
      receiverId: 'usr-101',
      text: 'Hi Alex! Checking in on how you are feeling today after work.',
      audioUrl: '',
      imageUrl: '',
      status: 'Read',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'msg-2',
      conversationId: 'usr-101_usr-caregiver',
      senderId: 'usr-101',
      receiverId: 'usr-caregiver',
      text: 'Felt a bit anxious earlier, but completed the 5-minute box breathing. Feeling calmer now!',
      audioUrl: '',
      imageUrl: '',
      status: 'Read',
      timestamp: new Date(Date.now() - 3600000).toISOString()
    }
  ],

  // AI Conversations Collection (Stores every Gemini AI interaction)
  aiConversations: [
    {
      id: 'aic-1',
      userId: 'usr-101',
      userRole: 'user',
      prompt: 'I have a headache and feel anxious',
      imageBase64: null,
      structuredResult: {
        aiAssessment: 'Symptoms indicate tension headache and stress-induced emotional arousal.',
        possibleCauses: ['Somatic stress response', 'Mild dehydration', 'Muscle tension'],
        severityLevel: 'Low',
        suggestedSelfCare: ['Drink 500ml water', 'Practice 5-min box breathing', 'Rest in dim room'],
        generalPrecautions: ['Avoid screen glare', 'Do not take unprescribed medicine'],
        recommendedNextSteps: ['Monitor for 2 hours', 'Reach out to caregiver if pain worsens'],
        educationalResources: ['Understanding Stress Headaches in Recovery'],
        caregiverAttentionRecommended: false,
        timestamp: new Date(Date.now() - 7200000).toISOString()
      },
      timestamp: new Date(Date.now() - 7200000).toISOString()
    }
  ],

  // Notifications Collection
  notifications: [
    {
      id: 'notif-1',
      userId: 'usr-101',
      title: 'Caregiver Check-in Delivered',
      message: 'Sarah Morgan sent you an encouraging check-in.',
      type: 'check_in',
      isRead: false,
      timestamp: new Date().toISOString()
    }
  ],

  profiles: [
    {
      userId: 'usr-101',
      primaryAddictionType: 'Alcohol & Prescription Opioids',
      sobrietyStartDate: '2025-11-15',
      streakDays: 252
    },
    {
      userId: 'usr-102',
      primaryAddictionType: 'Cannabis Dependency',
      sobrietyStartDate: '2026-07-20',
      streakDays: 5
    }
  ],

  interventions: [],

  activityLogs: [
    {
      id: 'act-1',
      userId: 'usr-101',
      userRole: 'user',
      userName: 'Alex Morgan',
      actionType: 'PATIENT_AI_ASSESSMENT',
      description: 'Patient consulted AI Assistant for headache symptoms.',
      timestamp: new Date(Date.now() - 7200000).toISOString()
    }
  ],

  moodLogs: [
    { id: 'm-1', userId: 'usr-101', moodRating: 8, cravingLevel: 2, stressLevel: 3, recordedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: 'm-2', userId: 'usr-101', moodRating: 5, cravingLevel: 6, stressLevel: 7, recordedAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'm-3', userId: 'usr-101', moodRating: 8, cravingLevel: 2, stressLevel: 3, recordedAt: new Date().toISOString() }
  ],

  riskAssessments: [
    { id: 'risk-1', userId: 'usr-101', riskScore: 28, riskLevel: 'Low', triggersIdentified: ['Mild evening stress'], recommendedAction: 'Keep up morning routine.', assessedAt: new Date().toISOString() }
  ],

  journalEntries: []
};

/**
 * Log an activity for any role
 */
export const logActivity = (userId, userRole, userName, actionType, description) => {
  const entry = {
    id: 'act-' + Date.now().toString(36),
    userId, userRole, userName: userName || userId, actionType, description,
    timestamp: new Date().toISOString()
  };
  mockDb.activityLogs.unshift(entry);
  return entry;
};
