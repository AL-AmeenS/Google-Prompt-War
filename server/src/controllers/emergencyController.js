import { generateEmergencyScript } from '../services/geminiService.js';
import { mockDb } from '../services/mockDb.js';

export const triggerEmergency = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const { triggeredBy = 'button_click', distressLevel = 'high', userLocation } = req.body;

    const user = mockDb.users.find(u => u.id === userId) || mockDb.users[0];

    // Generate zero-typing emergency audio grounding script via Gemini
    const groundingScript = await generateEmergencyScript({ distressLevel, userId });

    const newEmergency = {
      id: 'emg-' + Date.now().toString(36),
      userId,
      triggeredBy,
      distressLevel,
      userLocation: userLocation || 'San Francisco Bay Area, CA (Auto-located)',
      caregiverNotified: true,
      resolvedStatus: 'active',
      createdAt: new Date().toISOString()
    };

    mockDb.emergencyEvents.push(newEmergency);

    const crisisHelplines = [
      { name: '988 Suicide & Crisis Lifeline', phone: '988', textSupport: 'Text 988', available: '24/7 Free & Confidential' },
      { name: 'SAMHSA National Helpline', phone: '1-800-662-4357', textSupport: 'Substance Abuse Hotline', available: '24/7 Free Treatment Referral' },
      { name: 'Crisis Text Line', phone: '741741', textSupport: 'Text HOME to 741741', available: '24/7 SMS Crisis Support' }
    ];

    const nearbyHospitals = [
      { name: 'UCSF Medical Center - Emergency Room', distance: '1.2 miles', address: '505 Parnassus Ave, San Francisco', phone: '(415) 476-1000' },
      { name: 'St. Mary Medical Center Behavioral Health', distance: '2.8 miles', address: '450 Stanyan St, San Francisco', phone: '(415) 668-1000' }
    ];

    res.json({
      success: true,
      emergencyId: newEmergency.id,
      groundingScript,
      emergencyContacts: user.emergencyContacts || [],
      crisisHelplines,
      nearbyHospitals,
      caregiverNotified: true,
      activeSafetyTimerSeconds: 300,
      timestamp: newEmergency.createdAt
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const resolveEmergency = async (req, res) => {
  try {
    const { emergencyId } = req.params;
    const event = mockDb.emergencyEvents.find(e => e.id === emergencyId);
    if (event) {
      event.resolvedStatus = 'resolved';
    }
    res.json({ success: true, message: 'Emergency safety status updated to resolved.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
