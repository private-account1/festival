import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import GeometricBackground from './components/GeometricBackground';
import Navbar from './components/Navbar';
import { useData } from './contexts/DataContext';

import HomePage from './pages/HomePage';
import SchedulesPage from './pages/SchedulesPage';
import ResultsPage from './pages/ResultsPage';
import GalleryPage from './pages/GalleryPage';
import CandidateProfilePage from './pages/CandidateProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeamDashboard from './pages/team/TeamDashboard';

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: 'admin' | 'team_leader' }) {
  const { user, loading, isAdmin, isTeamLeader, promoteToAdmin } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (role === 'admin' && !isAdmin) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-xl font-semibold text-slate-700">Admin access required</h2>
        <p className="text-slate-500 text-sm">In demo mode you can promote this session to Admin.</p>
        <button
          onClick={promoteToAdmin}
          className="px-5 py-2.5 rounded-full bg-crimson text-white font-medium hover:bg-crimson-dark transition"
        >
          Promote to Admin (Demo)
        </button>
      </div>
    );
  }
  if (role === 'team_leader' && !isTeamLeader && !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const { settings } = useData();

  return (
    <div className="min-h-screen relative">
      <GeometricBackground />
      <Navbar festName={settings.festName} logoUrl={settings.logoUrl} />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/schedules" element={<SchedulesPage />} />
          <Route path="/results/*" element={<ResultsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/candidate/:id" element={<CandidateProfilePage />} />
          <Route path="/admin/*" element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/team/*" element={
            <ProtectedRoute role="team_leader">
              <TeamDashboard />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
