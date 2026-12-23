import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, BookOpen, Trophy, Layers } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';

function Countdown({ target }: { target: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const units = [
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Mins', value: mins },
    { label: 'Secs', value: secs },
  ];
  return (
    <div className="flex gap-3 sm:gap-4 justify-center">
      {units.map(u => (
        <div key={u.label} className="bg-white border border-slate-200 rounded-2xl px-4 py-3 min-w-[70px] text-center shadow-sm">
          <div className="text-2xl sm:text-3xl font-bold text-crimson tabular-nums">{String(u.value).padStart(2, '0')}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wide mt-0.5">{u.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { settings, teams, candidates, programmes, disciplines } = useData();

  const stats = [
    { label: 'Disciplines', value: disciplines.length, icon: Layers, color: 'text-blue-600 bg-blue-50' },
    { label: 'Programmes', value: programmes.length, icon: BookOpen, color: 'text-crimson bg-red-50' },
    { label: 'Teams', value: teams.length, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Candidates', value: candidates.length, icon: Trophy, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-12">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson/10 text-crimson text-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-crimson animate-pulse" />
          {settings.theme}
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900">
          {settings.festName}
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
          {settings.tagline}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {settings.startDate} – {settings.endDate}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            {settings.venue}
          </span>
        </div>

        <div className="pt-4">
          <p className="text-sm text-slate-500 mb-3 font-medium">Event starts in</p>
          <Countdown target={settings.countdownTimestamp} />
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link
            to="/results"
            className="px-6 py-2.5 rounded-full bg-crimson text-white font-medium hover:bg-crimson-dark transition shadow-md shadow-crimson/20"
          >
            View Live Results
          </Link>
          <Link
            to="/schedules"
            className="px-6 py-2.5 rounded-full bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition"
          >
            Full Schedule
          </Link>
        </div>
      </motion.section>

      {/* Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
          >
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </motion.section>

      {/* Quick links / About */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm"
      >
        <h2 className="text-xl font-semibold text-slate-900 mb-3">About the Festival</h2>
        <p className="text-slate-600 leading-relaxed max-w-3xl">
          Welcome to {settings.festName} — a celebration of academic excellence, artistic expression, and scientific curiosity. 
          Students from competing houses showcase their talents across literary, fine arts, performing arts, and STEM disciplines. 
          Explore live results, schedules, and the photo gallery. Team leaders can manage registrations after signing in.
        </p>
      </motion.section>
    </div>
  );
}
