import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LabProvider } from './lib/LabContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import PasswordChallenge from './challenges/PasswordChallenge';
import IdorChallenge from './challenges/IdorChallenge';
import PhishingChallenge from './challenges/PhishingChallenge';
import SqlChallenge from './challenges/SqlChallenge';
import XssChallenge from './challenges/XssChallenge';
import { CURRENT_SESSION } from './data/users';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Don't jump around while someone is changing IDs inside the IDOR lab.
    if (!pathname.startsWith('/idor/employees/')) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// HashRouter keeps routing working on GitHub Pages (no server rewrites needed),
// and still gives the IDOR challenge an editable URL: #/idor/employees/1047
export default function App() {
  return (
    <LabProvider>
      <HashRouter>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/password" element={<PasswordChallenge />} />
            <Route path="/idor" element={<Navigate to={`/idor/employees/${CURRENT_SESSION.userId}`} replace />} />
            <Route path="/idor/employees/:id" element={<IdorChallenge />} />
            <Route path="/phishing" element={<PhishingChallenge />} />
            <Route path="/sqli" element={<SqlChallenge />} />
            <Route path="/xss" element={<XssChallenge />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </LabProvider>
  );
}
