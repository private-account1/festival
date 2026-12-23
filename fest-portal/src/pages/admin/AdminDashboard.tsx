import { useState } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import {
  LayoutDashboard, UsersRound, BookOpen,
  Trophy, Image, Settings, Eye, EyeOff
} from 'lucide-react';
import clsx from 'clsx';
import { useData } from '../../contexts/DataContext';
import toast from 'react-hot-toast';

const tabs = [
  { to: 'overview', label: 'Overview', icon: LayoutDashboard },
  { to: 'teams', label: 'Teams & Roster', icon: UsersRound },
  { to: 'programmes', label: 'Programmes', icon: BookOpen },
  { to: 'results', label: 'Results Engine', icon: Trophy },
  { to: 'gallery', label: 'Gallery', icon: Image },
  { to: 'settings', label: 'Settings', icon: Settings },
];

function Overview() {
  const { settings, setSettings, teams, candidates, programmes, entries, gallery } = useData();
  const published = entries.filter(e => e.published).length;
  const pendingPhotos = gallery.filter(g => g.status === 'pending').length;

  const toggle = (key: 'publicDashboardVisible' | 'publicResultsVisible') => {
    setSettings({ ...settings, [key]: !settings[key] });
    toast.success('Visibility updated');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Overview</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Teams', value: teams.length },
          { label: 'Candidates', value: candidates.length },
          { label: 'Programmes', value: programmes.length },
          { label: 'Published Results', value: published },
        ].map(k => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="text-2xl font-bold text-slate-900">{k.value}</div>
            <div className="text-sm text-slate-500">{k.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold">Public Visibility</h2>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => toggle('publicResultsVisible')}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition',
              settings.publicResultsVisible ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'
            )}
          >
            {settings.publicResultsVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            Results: {settings.publicResultsVisible ? 'Visible' : 'Hidden'}
          </button>
          <button
            onClick={() => toggle('publicDashboardVisible')}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition',
              settings.publicDashboardVisible ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'
            )}
          >
            {settings.publicDashboardVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            Dashboard: {settings.publicDashboardVisible ? 'Visible' : 'Hidden'}
          </button>
        </div>
        {pendingPhotos > 0 && <p className="text-sm text-amber-600">{pendingPhotos} photo(s) pending approval</p>}
      </div>
    </div>
  );
}

function TeamsRoster() {
  const { teams, candidates } = useData();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Teams & Roster</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        {teams.map(t => (
          <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm" style={{ backgroundColor: t.color + '33', color: t.color }}>{t.code}</div>
              <div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-xs text-slate-500">{t.motto}</div>
              </div>
            </div>
            <div className="mt-3 text-sm text-slate-600">{candidates.filter(c => c.teamId === t.id).length} candidates</div>
          </div>
        ))}
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b text-sm font-semibold text-slate-600">All Candidates</div>
        {candidates.map(c => {
          const team = teams.find(t => t.id === c.teamId);
          return (
            <div key={c.id} className="px-4 py-2.5 border-b border-slate-50 flex items-center gap-3 text-sm">
              <span className="font-mono text-slate-400 w-10">{c.chestNo}</span>
              <span className="font-medium flex-1">{c.name}</span>
              <span className="text-slate-500">{team?.code}</span>
              <span className="text-xs bg-slate-100 px-2 py-0.5 rounded">{c.section}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProgrammesAdmin() {
  const { programmes, disciplines, sections } = useData();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Programmes</h1>
      <div className="space-y-2">
        {programmes.map(p => {
          const disc = disciplines.find(d => d.id === p.disciplineId);
          const sec = sections.find(s => s.id === p.sectionId);
          return (
            <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-slate-500">{disc?.name} · {sec?.name} · {p.type} · {p.stage}</div>
              </div>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full', p.registrationOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                {p.registrationOpen ? 'Reg Open' : 'Reg Closed'}
              </span>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full', p.published ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700')}>
                {p.published ? 'Published' : 'Draft'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ResultsEngine() {
  const { programmes, entries, setEntries, candidates, teams } = useData();
  const [selectedProg, setSelectedProg] = useState(programmes[0]?.id || '');
  const togglePublish = (entryId: string) => {
    setEntries(prev => prev.map(e => e.id === entryId ? { ...e, published: !e.published } : e));
    toast.success('Entry updated');
  };
  const progEntries = entries.filter(e => e.programmeId === selectedProg);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Results Engine</h1>
      <select value={selectedProg} onChange={e => setSelectedProg(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm">
        {programmes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {progEntries.map(e => {
          const names = e.candidateIds.map(cid => candidates.find(c => c.id === cid)?.name || '?').join(', ');
          const team = teams.find(t => t.id === e.teamId);
          return (
            <div key={e.id} className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium flex-1">{names}</span>
              <span className="text-slate-500">{team?.code}</span>
              <span>Pos: {e.position ?? '—'}</span>
              <span>Grade: {e.grade ?? '—'}</span>
              <span className="font-semibold text-crimson">{e.points ?? 0} pts</span>
              <button onClick={() => togglePublish(e.id)} className={clsx('px-2 py-1 rounded-lg text-xs font-medium', e.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                {e.published ? 'Published' : 'Draft'}
              </button>
            </div>
          );
        })}
        {progEntries.length === 0 && <div className="py-8 text-center text-slate-400">No entries for this programme.</div>}
      </div>
    </div>
  );
}

function GalleryAdmin() {
  const { gallery, setGallery } = useData();
  const approve = (id: string) => { setGallery(prev => prev.map(g => g.id === id ? { ...g, status: 'approved' as const } : g)); toast.success('Approved'); };
  const reject = (id: string) => { setGallery(prev => prev.map(g => g.id === id ? { ...g, status: 'rejected' as const } : g)); toast.success('Rejected'); };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Gallery Moderation</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map(g => (
          <div key={g.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <img src={g.url} alt={g.caption} className="w-full h-36 object-cover" />
            <div className="p-3">
              <div className="font-medium text-sm">{g.caption}</div>
              <div className="text-xs text-slate-500 mt-0.5">{g.category} · {g.status}</div>
              {g.status === 'pending' && (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => approve(g.id)} className="px-2 py-1 text-xs rounded-lg bg-emerald-50 text-emerald-700">Approve</button>
                  <button onClick={() => reject(g.id)} className="px-2 py-1 text-xs rounded-lg bg-red-50 text-red-600">Reject</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsAdmin() {
  const { settings, setSettings } = useData();
  const [form, setForm] = useState(settings);
  const save = () => { setSettings(form); toast.success('Settings saved'); };
  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold">Festival Settings</h1>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        {(['festName', 'tagline', 'theme', 'venue'] as const).map(key => (
          <label key={key} className="block">
            <span className="text-sm font-medium text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
            <input value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-crimson/30" />
          </label>
        ))}
        <button onClick={save} className="px-5 py-2.5 rounded-full bg-crimson text-white font-medium hover:bg-crimson-dark transition">Save Settings</button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <aside className="lg:w-56 shrink-0">
        <nav className="bg-white border border-slate-200 rounded-2xl p-2 sticky top-28 shadow-sm">
          {tabs.map(t => (
            <NavLink key={t.to} to={`/admin/${t.to}`} className={({ isActive }) => clsx('flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition', isActive ? 'bg-crimson/10 text-crimson' : 'text-slate-600 hover:bg-slate-50')}>
              <t.icon className="w-4 h-4" />
              {t.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <Routes>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="teams" element={<TeamsRoster />} />
          <Route path="programmes" element={<ProgrammesAdmin />} />
          <Route path="results" element={<ResultsEngine />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
        </Routes>
      </div>
    </div>
  );
}
