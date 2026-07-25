import api from './api';

export const authService = {
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    if (res.data.token) {
      localStorage.setItem('recovery_token', res.data.token);
      localStorage.setItem('recovery_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data.token) {
      localStorage.setItem('recovery_token', res.data.token);
      localStorage.setItem('recovery_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get('/auth/profile');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },
  getMyActivities: async () => {
    const res = await api.get('/auth/my-activities');
    return res.data;
  },
  getMyCaregiver: async () => {
    const res = await api.get('/auth/my-caregiver');
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('recovery_token');
    localStorage.removeItem('recovery_user');
  }
};

export const patientAIService = {
  assess: async (prompt, imageBase64 = null) => {
    const res = await api.post('/ai/patient', { prompt, imageBase64 });
    return res.data;
  },
  getAssessment: async (prompt, imageBase64 = null) => {
    const res = await api.post('/ai/patient', { prompt, imageBase64 });
    return res.data;
  }
};

export const caregiverAIService = {
  guidance: async (prompt, patientId = null, imageBase64 = null) => {
    const res = await api.post('/ai/caregiver', { prompt, patientId, imageBase64 });
    return res.data;
  },
  moodSummary: async (patientId, patientName) => {
    const res = await api.post('/ai/caregiver/mood-summary', { patientId, patientName });
    return res.data;
  },
  riskEscalation: async (patientName, riskIndicators) => {
    const res = await api.post('/ai/caregiver/risk-escalation', { patientName, riskIndicators });
    return res.data;
  },
  sessionNote: async (patientName, sessionDetails) => {
    const res = await api.post('/ai/caregiver/session-note', { patientName, sessionDetails });
    return res.data;
  },
  milestoneCelebration: async (patientId, patientName, streakDays) => {
    const res = await api.post('/ai/caregiver/milestone', { patientId, patientName, streakDays });
    return res.data;
  },
  relapsePreventionScript: async (patientName, triggers) => {
    const res = await api.post('/ai/caregiver/prevention-script', { patientName, triggers });
    return res.data;
  },
  familyLetter: async (patientName, progressUpdate, caregiverName) => {
    const res = await api.post('/ai/caregiver/family-letter', { patientName, progressUpdate, caregiverName });
    return res.data;
  }
};

export const messageService = {
  sendMessage: async (messageData) => {
    const res = await api.post('/messages', messageData);
    return res.data;
  },
  getMessages: async (conversationId) => {
    const res = await api.get(`/messages/${conversationId}`);
    return res.data;
  }
};

export const chatService = {
  sendMessage: async (message, history = [], imageBase64 = null) => {
    const res = await api.post('/chat', { message, history, imageBase64 });
    return res.data;
  }
};

export const emergencyService = {
  triggerEmergency: async (details = {}) => {
    const res = await api.post('/emergency', details);
    return res.data;
  },
  resolveEmergency: async (emergencyId) => {
    const res = await api.put(`/emergency/${emergencyId}/resolve`);
    return res.data;
  }
};

export const dashboardService = {
  getOverview: async () => {
    const res = await api.get('/dashboard');
    return res.data;
  },
  getPatientDashboard: async () => {
    const res = await api.get('/dashboard/patient');
    return res.data;
  },
  getCaregiverDashboard: async () => {
    const res = await api.get('/dashboard/caregiver');
    return res.data;
  }
};

export const moodService = {
  logMood: async (moodData) => {
    const res = await api.post('/mood', moodData);
    return res.data;
  },
  getHistory: async () => {
    const res = await api.get('/mood/history');
    return res.data;
  }
};

export const journalService = {
  createEntry: async (entryData) => {
    const res = await api.post('/journal', entryData);
    return res.data;
  },
  getHistory: async () => {
    const res = await api.get('/journal/history');
    return res.data;
  }
};

export const caregiverService = {
  getPatients: async () => {
    const res = await api.get('/caregiver/patients');
    return res.data;
  },
  addPatient: async (patientData) => {
    const res = await api.post('/caregiver/add-patient', patientData);
    return res.data;
  },
  sendCheckIn: async (patientId, message) => {
    const res = await api.post('/caregiver/check-in', { patientId, message });
    return res.data;
  },
  consultAIAndApply: async (patientId, patientProblem) => {
    const res = await api.post('/caregiver/consult-ai', { patientId, patientProblem });
    return res.data;
  },
  getInterventions: async () => {
    const res = await api.get('/caregiver/patient-interventions');
    return res.data;
  },
  completeIntervention: async (interventionId) => {
    const res = await api.put(`/caregiver/interventions/${interventionId}/complete`);
    return res.data;
  }
};

export const adminService = {
  getAdminStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },
  getActivityLogs: async (role = 'all') => {
    const res = await api.get(`/admin/activity-logs?role=${role}`);
    return res.data;
  },
  getUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },
  updateUserRole: async (userId, role) => {
    const res = await api.put(`/admin/users/${userId}/role`, { role });
    return res.data;
  }
};

export const educationService = {
  getResources: async () => {
    const res = await api.get('/resources');
    return res.data;
  },
  generateLesson: async (topic) => {
    const res = await api.post('/resources/generate', { topic });
    return res.data;
  }
};

export const riskService = {
  getAssessment: async () => {
    const res = await api.get('/risk/assess');
    return res.data;
  }
};
