import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { VoiceProvider } from './context/VoiceContext';
import { EmergencyProvider, useEmergency } from './context/EmergencyContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { AIChatPage } from './pages/AIChatPage';
import { AIHealthChatPage } from './pages/AIHealthChatPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { JournalPage } from './pages/JournalPage';
import { EducationPage } from './pages/EducationPage';
import { CaregiverDashboardPage } from './pages/CaregiverDashboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

function AppContent() {
  const navigate = useNavigate();

  const handleWakeWordTrigger = () => {
    navigate('/emergency');
  };

  return (
    <VoiceProvider onWakeWordTrigger={handleWakeWordTrigger}>
      <EmergencyProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
          <Navbar />
          <div className="flex flex-1">
            <Sidebar />
            <main className="flex-1 overflow-x-hidden">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/chat" element={<AIChatPage />} />
                <Route path="/ai-chat" element={<AIHealthChatPage />} />
                <Route path="/emergency" element={<EmergencyPage />} />
                <Route path="/journal" element={<JournalPage />} />
                <Route path="/education" element={<EducationPage />} />
                <Route path="/caregiver" element={<CaregiverDashboardPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </main>
          </div>
        </div>
      </EmergencyProvider>
    </VoiceProvider>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
