import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { VoiceProvider } from './context/VoiceContext';
import { EmergencyProvider } from './context/EmergencyContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { Loader2 } from 'lucide-react';

const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const AIChatPage = lazy(() => import('./pages/AIChatPage').then(m => ({ default: m.AIChatPage })));
const AIHealthChatPage = lazy(() => import('./pages/AIHealthChatPage').then(m => ({ default: m.AIHealthChatPage })));
const EmergencyPage = lazy(() => import('./pages/EmergencyPage').then(m => ({ default: m.EmergencyPage })));
const JournalPage = lazy(() => import('./pages/JournalPage').then(m => ({ default: m.JournalPage })));
const EducationPage = lazy(() => import('./pages/EducationPage').then(m => ({ default: m.EducationPage })));
const CaregiverDashboardPage = lazy(() => import('./pages/CaregiverDashboardPage').then(m => ({ default: m.CaregiverDashboardPage })));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh] gap-3 text-teal-400 font-semibold text-sm">
    <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
    <span>Loading RecoveryAI Module...</span>
  </div>
);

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
              <Suspense fallback={<PageLoader />}>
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
              </Suspense>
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
