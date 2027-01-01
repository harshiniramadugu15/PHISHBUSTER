import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import CyberBackground3D from './components/CyberBackground3D.jsx';
import CinematicIntro3D from './components/CinematicIntro3D.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MessageDetector from './pages/MessageDetector.jsx';
import EmailDetector from './pages/EmailDetector.jsx';
import LinkAnalyzer from './pages/LinkAnalyzer.jsx';
import SafetyAdvisor from './pages/SafetyAdvisor.jsx';
import AuthPage from './pages/AuthPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';

export default function App() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#111315] text-[#FFFFFF]">
      <CinematicIntro3D />
      <CyberBackground3D />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <div key={location.pathname} className="page-enter">
            <Routes location={location}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/detect/message" element={<MessageDetector />} />
              <Route path="/detect/email" element={<EmailDetector />} />
              <Route path="/detect/url" element={<LinkAnalyzer />} />
              <Route path="/advisor" element={<SafetyAdvisor />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <HistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
