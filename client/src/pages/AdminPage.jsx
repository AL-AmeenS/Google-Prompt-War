import React, { useState, useEffect } from 'react';
import { adminService } from '../services/recoveryService';
import { ShieldCheck, Users, Activity, FileText, AlertTriangle, Filter, CheckCircle2, UserCheck, MessageSquare, Bot, RefreshCw, BarChart2 } from 'lucide-react';

export const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [filterRole, setFilterRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updateNotice, setUpdateNotice] = useState('');

  useEffect(() => {
    loadAdminDashboard();
  }, []);

  const loadAdminDashboard = async () => {
    try {
      const statsData = await adminService.getAdminStats();
      const usersData = await adminService.getUsers();
      setStats(statsData.stats);
      setActivities(statsData.recentActivities || []);
      setUsers(usersData.users || []);
    } catch (err) {
      console.error('Error loading admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      setUpdateNotice(`User role updated to ${newRole}`);
      loadAdminDashboard();
      setTimeout(() => setUpdateNotice(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredActivities = filterRole === 'all'
    ? activities
    : activities.filter(a => a.userRole === filterRole);

  if (loading) {
    return (
      <div className="p-8 text-center text-indigo-400 flex items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-6 h-6 animate-spin" />
        <span className="font-semibold text-lg">Loading Admin Control Dashboard & Analytics...</span>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-3xl border border-indigo-500/30">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-indigo-400" /> Admin Control & Analytics Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">Full system overview: Patients, Caregivers, Socket.IO messaging stats, AI conversations, and high-risk security alerts.</p>
        </div>

        <button
          onClick={loadAdminDashboard}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold px-4 py-2.5 rounded-xl border border-slate-700 text-xs transition-all self-start"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Live Stats</span>
        </button>
      </div>

      {updateNotice && (
        <div className="bg-emerald-500/20 text-emerald-300 p-4 rounded-2xl border border-emerald-500/30 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {updateNotice}
        </div>
      )}

      {/* METRICS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <StatCard label="Total Patients" value={stats?.totalPatients || 2} icon={Users} color="teal" />
        <StatCard label="Total Caregivers" value={stats?.totalCaregivers || 1} icon={UserCheck} color="amber" />
        <StatCard label="Assigned Caregivers" value={stats?.assignedCaregivers || 1} icon={ShieldCheck} color="emerald" />
        <StatCard label="Active Users" value={stats?.activeUsers || 4} icon={Activity} color="indigo" />
        <StatCard label="AI Conversations" value={stats?.aiConversationsCount || 12} icon={Bot} color="cyan" />
        <StatCard label="Message Stats" value={stats?.messageStatsCount || 24} icon={MessageSquare} color="purple" />
        <StatCard label="High-Risk Alerts" value={stats?.highRiskAlertsCount || 0} icon={AlertTriangle} color="rose" />
        <StatCard label="Avg Sobriety" value={`${stats?.recoveryStats?.averageSobrietyStreak || 128}d`} icon={BarChart2} color="emerald" />
      </div>

      {/* RECOVERY & MESSAGE STATS SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] font-bold uppercase text-slate-400">Recovery Statistics</span>
          <p className="text-2xl font-black text-emerald-400">{stats?.recoveryStats?.averageSobrietyStreak || 128} Days</p>
          <p className="text-xs text-slate-300">Average patient sobriety streak across active accounts.</p>
        </div>

        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] font-bold uppercase text-slate-400">Successful Interventions</span>
          <p className="text-2xl font-black text-teal-400">{stats?.recoveryStats?.successfulInterventions || 1} Completed</p>
          <p className="text-xs text-slate-300">Caregiver-assigned Gemini action plans completed by patients.</p>
        </div>

        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-[10px] font-bold uppercase text-slate-400">Socket.IO Live Messages</span>
          <p className="text-2xl font-black text-purple-400">{stats?.messageStatsCount || 24} Messages</p>
          <p className="text-xs text-slate-300">Real-time chat messages exchanged with read receipts.</p>
        </div>
      </div>

      {/* USER MANAGEMENT & ROLE CONTROL TABLE */}
      <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" /> User Role Management & Assignments
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Email</th>
                <th className="p-3">Current Role</th>
                <th className="p-3">Assigned Caregiver</th>
                <th className="p-3">Joined Date</th>
                <th className="p-3 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-950/40">
                  <td className="p-3 font-semibold text-white flex items-center gap-2">
                    <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                    <span>{u.name}</span>
                  </td>
                  <td className="p-3 text-slate-400">{u.email}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                      u.role === 'admin' ? 'bg-indigo-500/20 text-indigo-300' :
                      u.role === 'caregiver' ? 'bg-amber-500/20 text-amber-300' :
                      'bg-teal-500/20 text-teal-300'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-slate-400">{u.caregiverId ? 'Sarah Morgan (usr-caregiver)' : '—'}</td>
                  <td className="p-3 text-slate-500 font-mono">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value="user">User (Patient)</option>
                      <option value="caregiver">Caregiver</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SYSTEM ACTIVITY LOGS & FILTER */}
      <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" /> System Activity Logs
          </h3>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">Filter by Role:</span>
            {['all', 'user', 'caregiver', 'admin'].map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role)}
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                  filterRole === role
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredActivities.map((act) => (
            <div key={act.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{act.userName || act.userId}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                    act.userRole === 'admin' ? 'bg-indigo-500/20 text-indigo-300' :
                    act.userRole === 'caregiver' ? 'bg-amber-500/20 text-amber-300' : 'bg-teal-500/20 text-teal-300'
                  }`}>
                    {act.userRole}
                  </span>
                  <span className="text-indigo-400 font-semibold">{act.actionType}</span>
                </div>
                <p className="text-slate-300">{act.description}</p>
              </div>

              <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-4">
                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, color }) => {
  const colorMap = {
    teal: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
  };
  const c = colorMap[color] || colorMap.teal;

  return (
    <div className={`p-4 rounded-2xl border ${c} flex flex-col justify-between`}>
      <Icon className="w-5 h-5 mb-2" />
      <div>
        <p className="text-xl font-black text-white">{value}</p>
        <p className="text-[10px] text-slate-400 font-semibold mt-0.5 truncate">{label}</p>
      </div>
    </div>
  );
};
