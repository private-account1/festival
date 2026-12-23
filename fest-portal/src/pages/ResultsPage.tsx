import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Trophy, LayoutList, Users, Award } from 'lucide-react';
import clsx from 'clsx';
import Leaderboard from './results/Leaderboard';
import SectionLeaderboard from './results/SectionLeaderboard';
import ProgrammesResults from './results/ProgrammesResults';
import CandidatesDirectory from './results/CandidatesDirectory';
import { useData } from '../contexts/DataContext';

const tabs = [
  { to: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: 'sections', label: 'Section Leaderboard', icon: Award },
  { to: 'programmes', label: 'Programmes', icon: LayoutList },
  { to: 'candidates', label: 'Candidates', icon: Users },
];

export default function ResultsPage() {
  const { settings } = useData();

  if (!settings.publicResultsVisible) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-slate-700">Results Portal is currently hidden</h2>
        <p className="text-slate-500 mt-2">Please check back later or contact the organizers.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Sidebar */}
      <aside className="lg:w-56 shrink-0 no-print">
        <nav className="bg-white border border-slate-200 rounded-2xl p-2 sticky top-28 shadow-sm">
          {tabs.map(t => (
            <NavLink
              key={t.to}
              to={`/results/${t.to}`}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition',
                  isActive ? 'bg-crimson/10 text-crimson' : 'text-slate-600 hover:bg-slate-50'
                )
              }
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <Routes>
          <Route index element={<Navigate to="leaderboard" replace />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="sections" element={<SectionLeaderboard />} />
          <Route path="programmes" element={<ProgrammesResults />} />
          <Route path="candidates" element={<CandidatesDirectory />} />
        </Routes>
      </div>
    </div>
  );
}
