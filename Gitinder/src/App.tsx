import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Navbar } from "./components/layout/Navbar";
import { Layout } from "./components/layout/Layout";
import { Landing } from "./screens/Landing";
import { Discovery } from "./screens/Discovery";
import { Matches } from "./screens/Matches";
import { Profile } from "./screens/Profile";
import { Analytics } from "./screens/Analytics";
import { MatchState } from "./screens/MatchState";
import { Preloader } from "./components/Preloader";
import { AnimatePresence } from "motion/react";
import type { User, MatchEvent } from "./types";

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'contributor' | 'admin'>('contributor');
  const [activeMatch, setActiveMatch] = useState<MatchEvent | null>(null);
  const [showPreloader, setShowPreloader] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Validate origin to prevent cross-origin message injection (CR-02/WR-06)
      const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', 'https://gitinder.dev'];
      if (!allowedOrigins.includes(event.origin)) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        localStorage.setItem('token', event.data.token);
        setUser(event.data.user);
        setIsLoggedIn(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {showPreloader ? (
        <Preloader onComplete={() => setShowPreloader(false)} />
      ) : (
        <div className="flex flex-col min-h-screen bg-bg-base text-text-primary">
          <Navbar isLoggedIn={isLoggedIn} user={user} role={role} setRole={setRole} onLoginClick={handleConnect} />
          <Layout isLoggedIn={isLoggedIn} role={role}>
            <Routes>
              <Route path="/" element={!isLoggedIn ? <Landing onConnect={handleConnect} authLoading={authLoading} /> : <Navigate to="/swipe" replace />} />
              <Route path="/swipe" element={<Discovery role={role} onMatch={setActiveMatch} />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/profile" element={<Profile role={role} user={user} />} />
              <Route path="/analytics" element={<Analytics />} />
              {/* Catch all to swipe */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
          
          <AnimatePresence>
            {activeMatch && (
              <MatchState match={activeMatch} onClose={() => setActiveMatch(null)} />
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );

  async function handleConnect() {
    if (authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const redirectUri = `${window.location.origin}/api/auth/github/callback`;
      const response = await fetch(`/api/auth/github/url?redirectUri=${encodeURIComponent(redirectUri)}`);
      if (!response.ok) {
        throw new Error('Failed to get auth URL');
      }
      const { url } = await response.json();
      const authWindow = window.open(url, 'oauth_popup', 'width=600,height=700');
      if (!authWindow) {
        alert('Please allow popups for this site to connect your account.');
      }
    } catch (error) {
      setAuthError('Failed to connect to GitHub. Please try again.');
      console.error('OAuth error:', error);
    } finally {
      setAuthLoading(false);
    }
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

