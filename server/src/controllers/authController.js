import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { mockDb, logActivity } from '../services/mockDb.js';

export const register = async (req, res) => {
  try {
    const { name, email, password, role = 'user', primaryAddictionType, caregiverId } = req.body;

    if (mockDb.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase())) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const newUser = {
      id: 'usr-' + Date.now().toString(36),
      name,
      email,
      passwordHash: password || 'password123',
      role,
      caregiverId: caregiverId || 'usr-caregiver',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250`,
      emergencyContacts: [],
      createdAt: new Date().toISOString()
    };

    mockDb.users.push(newUser);

    if (role === 'user') {
      mockDb.profiles.push({
        userId: newUser.id,
        primaryAddictionType: primaryAddictionType || 'General Recovery Support',
        sobrietyStartDate: new Date().toISOString().split('T')[0],
        streakDays: 1
      });
    }

    logActivity(newUser.id, role, name, 'USER_REGISTERED', `New ${role} account registered: ${email}`);

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role, email: newUser.email, name: newUser.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email } = req.body;
    const user = mockDb.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    logActivity(user.id, user.role, user.name, 'USER_LOGIN', `${user.name} signed in (${user.role})`);

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, emergencyContacts: user.emergencyContacts }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = mockDb.users.find(u => u.id === userId) || req.user;
    const profile = mockDb.profiles.find(p => p.userId === userId) || {};
    res.json({ success: true, user, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, emergencyContacts } = req.body;
    const user = mockDb.users.find(u => u.id === userId);
    if (user) {
      if (name) user.name = name;
      if (emergencyContacts) user.emergencyContacts = emergencyContacts;
    }
    res.json({ success: true, message: 'Profile updated.', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get patient's own activity history
export const getMyActivities = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const myLogs = mockDb.activityLogs.filter(l => l.userId === userId);
    const myInterventions = mockDb.interventions.filter(i => i.patientId === userId);
    res.json({ success: true, logs: myLogs, interventions: myInterventions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get patient's assigned Caregiver details
export const getMyCaregiver = async (req, res) => {
  try {
    const userId = req.user?.id || 'usr-101';
    const user = mockDb.users.find(u => u.id === userId);
    const caregiverId = user?.caregiverId || 'usr-caregiver';
    const caregiver = mockDb.users.find(u => u.id === caregiverId) || mockDb.users.find(u => u.role === 'caregiver');

    res.json({
      success: true,
      caregiver: caregiver ? {
        id: caregiver.id,
        name: caregiver.name,
        email: caregiver.email,
        avatar: caregiver.avatar,
        phone: caregiver.emergencyContacts?.[0]?.phone || '+1 (555) 234-5678',
        role: 'Caregiver / Family Sponsor'
      } : null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
