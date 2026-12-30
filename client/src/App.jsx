import { Navigate, Route, Routes } from 'react-router-dom';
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
  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Routes>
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
      </main>
      <Footer />
    </div>
  );
}
