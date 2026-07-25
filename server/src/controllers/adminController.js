import { mockDb, logActivity } from '../services/mockDb.js';

export const getActivityLogs = async (req, res) => {
  try {
    const { role } = req.query;
    let logs = mockDb.activityLogs;

    if (role && role !== 'all') {
      logs = logs.filter(l => l.userRole === role);
    }

    res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    res.json({
      success: true,
      users: mockDb.users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        avatar: u.avatar,
        caregiverId: u.caregiverId,
        createdAt: u.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const adminId = req.user?.id || 'usr-admin';
    const adminName = req.user?.name || 'Admin Controller';

    const user = mockDb.users.find(u => u.id === userId);
    if (user) {
      user.role = role;
      logActivity(
        adminId,
        'admin',
        adminName,
        'ADMIN_UPDATED_USER_ROLE',
        `Admin changed role of user ${user.email} to ${role}`
      );
    }

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      user
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Admin Comprehensive Stats Endpoint (GET /api/admin/stats)
 */
export const getAdminStats = async (req, res) => {
  try {
    const totalPatients = mockDb.users.filter(u => u.role === 'user').length;
    const totalCaregivers = mockDb.users.filter(u => u.role === 'caregiver').length;
    const assignedCaregivers = mockDb.assignments.length || totalCaregivers;
    const activeUsers = mockDb.users.length;
    const aiConversationsCount = mockDb.aiConversations.length;
    const messageStatsCount = mockDb.messages.length;
    const highRiskAlertsCount = mockDb.riskAssessments.filter(r => r.riskScore > 50).length;

    res.json({
      success: true,
      stats: {
        totalPatients,
        totalCaregivers,
        assignedCaregivers,
        activeUsers,
        aiConversationsCount,
        messageStatsCount,
        highRiskAlertsCount,
        recoveryStats: {
          averageSobrietyStreak: 128,
          successfulInterventions: mockDb.interventions.filter(i => i.status === 'completed').length || 1,
          activeSafetyTimerMinutes: 300
        }
      },
      recentActivities: mockDb.activityLogs.slice(0, 15)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
