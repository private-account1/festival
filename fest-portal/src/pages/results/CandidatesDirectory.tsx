import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import clsx from 'clsx';

export default function CandidatesDirectory() {
  const { candidates, teams, individualStandings, sections } = useData();
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');

  const rankMap = useMemo(() => {
    const m = new Map<string, number>();
    individualStandings.forEach(s => m.set(s.id, s.rank));
    return m;
  }, [individualStandings]);

  const filtered = useMemo(() => {
    return candidates.filter(c => {
      if (sectionFilter !== 'all' && c.section !== sections.find(s => s.id === sectionFilter)?.name) return false;
      if (teamFilter !== 'all' && c.teamId !== teamFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.chestNo.includes(q);
      }
      return true;
    });
  }, [candidates, search, sectionFilter, teamFilter, sections]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Candidate Directory</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or chest no..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-crimson/30"
          />
        </div>
        <select
          value={teamFilter}
          onChange={e => setTeamFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">All Teams</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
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

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(c => {
          const team = teams.find(t => t.id === c.teamId);
          const rank = rankMap.get(c.id);
          return (
            <Link
              key={c.id}
              to={`/candidate/${c.id}`}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 hover:shadow-md hover:border-crimson/30 transition group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-crimson/20 to-crimson/5 flex items-center justify-center text-sm font-bold text-crimson group-hover:from-crimson group-hover:to-crimson-dark group-hover:text-white transition">
                {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-900 truncate">{c.name}</div>
                <div className="text-xs text-slate-500">#{c.chestNo} · {team?.code} · {c.section}</div>
              </div>
              {rank && rank <= 10 && (
                <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">#{rank}</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
