import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Printer, Clock, MapPin } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { format, parseISO } from 'date-fns';

export default function SchedulesPage() {
  const { programmes, schedules, disciplines, sections } = useData();
  const [search, setSearch] = useState('');
  const [dayFilter, setDayFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');

  const days = useMemo(() => {
    const set = new Set(programmes.map(p => p.date));
    return Array.from(set).sort();
  }, [programmes]);

  const stages = useMemo(() => {
    const set = new Set(programmes.map(p => p.stage));
    return Array.from(set).sort();
  }, [programmes]);

  const filtered = useMemo(() => {
    return programmes
      .filter(p => {
        if (dayFilter !== 'all' && p.date !== dayFilter) return false;
        if (stageFilter !== 'all' && p.stage !== stageFilter) return false;
        if (sectionFilter !== 'all' && p.sectionId !== sectionFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return p.name.toLowerCase().includes(q) || p.stage.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime));
  }, [programmes, dayFilter, stageFilter, sectionFilter, search]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Event Schedule</h1>
          <p className="text-slate-500 text-sm mt-1">Chronological timetable of all programmes</p>
        </div>
        <button
          onClick={handlePrint}
          className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-medium hover:bg-slate-50"
        >
          <Printer className="w-4 h-4" /> Print
        </button>
      </div>

      {/* Filters */}
      <div className="no-print flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search programmes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-crimson/30"
          />
        </div>
        <select
          value={dayFilter}
          onChange={e => setDayFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">All Days</option>
          {days.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={stageFilter}
          onChange={e => setStageFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">All Stages</option>
          {stages.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={sectionFilter}
          onChange={e => setSectionFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">All Sections</option>
          {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Cards */}
      <div className="grid gap-3">
        {filtered.map((p, i) => {
          const disc = disciplines.find(d => d.id === p.disciplineId);
          const sec = sections.find(s => s.id === p.sectionId);
          const time = p.scheduleTime.includes('T') ? p.scheduleTime.split('T')[1]?.slice(0, 5) : p.scheduleTime;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center gap-3 sm:min-w-[140px]">
                <div className="w-12 h-12 rounded-xl bg-crimson/10 text-crimson flex flex-col items-center justify-center text-xs font-semibold">
                  <span>{time}</span>
                </div>
                <div className="sm:hidden">
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500">{sec?.name} · {disc?.name}</div>
                </div>
              </div>
              <div className="flex-1 hidden sm:block">
                <div className="font-semibold text-slate-900">{p.name}</div>
                <div className="text-sm text-slate-500 mt-0.5">
                  {sec?.name} · {disc?.name} · {p.type}
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.stage}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{p.date}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.registrationOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {p.registrationOpen ? 'Open' : 'Closed'}
                </span>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">No programmes match your filters.</div>
        )}
      </div>
    </div>
  );
}
