import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';

// Code-splitting untuk halaman sekunder (Home dimuat eager agar LCP & CLS halaman utama optimal)
const Jobs = lazy(() => import('./pages/Jobs'));
const Companies = lazy(() => import('./pages/Companies'));
const LoginPelamar = lazy(() => import('./pages/LoginPelamar'));
const LoginPerusahaan = lazy(() => import('./pages/LoginPerusahaan'));
const ProfilePelamar = lazy(() => import('./pages/ProfilePelamar'));
const CompanyDashboard = lazy(() => import('./pages/CompanyDashboard'));

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen text-sm text-slate-500">
      Memuat halaman...
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  // Pages with their own dedicated full-page headers/footers
  const isDedicatedAuthOrDashboard =
    location.pathname === '/login-pelamar' ||
    location.pathname === '/login-perusahaan' ||
    location.pathname === '/company-dashboard';

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased">
      {!isDedicatedAuthOrDashboard && <Navbar />}
      <main className="flex-grow">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/login-pelamar" element={<LoginPelamar />} />
            <Route path="/login-perusahaan" element={<LoginPerusahaan />} />
            <Route path="/profile" element={<ProfilePelamar />} />
            <Route path="/company-dashboard" element={<CompanyDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isDedicatedAuthOrDashboard && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
