import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Medal } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import clsx from 'clsx';

export default function ProgrammesResults() {
  const { programmes, entries, candidates, teams, disciplines, sections } = useData();
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);

  const published = programmes.filter(p => p.published);

  const filtered = useMemo(() => {
    return published.filter(p => {
      if (sectionFilter !== 'all' && p.sectionId !== sectionFilter) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [published, sectionFilter, search]);

  const selectedProg = programmes.find(p => p.id === selected);
  const selectedEntries = entries
    .filter(e => e.programmeId === selected && e.published)
    .sort((a, b) => (a.position || 99) - (b.position || 99));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Programme Results</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search programmes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-crimson/30"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          <button
            onClick={() => setSectionFilter('all')}
            className={clsx('px-3 py-1.5 rounded-full text-xs font-medium', sectionFilter === 'all' ? 'bg-crimson text-white' : 'bg-slate-100 text-slate-600')}
          >
            All
          </button>
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setSectionFilter(s.id)}
              className={clsx('px-3 py-1.5 rounded-full text-xs font-medium', sectionFilter === s.id ? 'bg-crimson text-white' : 'bg-slate-100 text-slate-600')}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p, i) => {
          const progEntries = entries.filter(e => e.programmeId === p.id && e.published);
          const disc = disciplines.find(d => d.id === p.disciplineId);
          return (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => setSelected(p.id)}
              className="text-left bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-crimson/30 transition group"
            >
              <div className="font-semibold text-slate-900 group-hover:text-crimson transition">{p.name}</div>
              <div className="text-xs text-slate-500 mt-1">{disc?.name} · {p.type}</div>
              <div className="flex gap-2 mt-3">
                {[1, 2, 3].map(pos => {
                  const e = progEntries.find(x => x.position === pos);
                  const team = e ? teams.find(t => t.id === e.teamId) : null;
                  return (
                    <div key={pos} className={clsx(
                      'flex-1 rounded-lg py-1.5 text-center text-xs font-medium',
                      pos === 1 ? 'bg-amber-50 text-amber-700' :
                      pos === 2 ? 'bg-slate-100 text-slate-600' :
                      'bg-orange-50 text-orange-700'
                    )}>
                      {team?.code || '—'}
                    </div>
                  );
                })}
              </div>
              <div className="text-xs text-slate-400 mt-2">{progEntries.length} results</div>
            </motion.button>
          );
        })}
      </div>

      {/* Detail modal */}
      <AnimatePresence>
        {selected && selectedProg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-auto"
            >
              <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
                <div>
                  <h2 className="font-bold text-lg text-slate-900">{selectedProg.name}</h2>
                  <p className="text-sm text-slate-500">Full result breakdown</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 rounded-full hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-3">
                {selectedEntries.length === 0 ? (
                  <p className="text-slate-400 text-center py-6">No published results.</p>
                ) : (
                  selectedEntries.map(e => {
                    const team = teams.find(t => t.id === e.teamId);
                    const names = e.candidateIds.map(cid => candidates.find(c => c.id === cid)?.name || '?').join(', ');
                    return (
                      <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                        <div className={clsx(
                          'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                          e.position === 1 ? 'bg-amber-400 text-white' :
                          e.position === 2 ? 'bg-slate-300 text-slate-700' :
                          e.position === 3 ? 'bg-amber-700/70 text-white' :
                          'bg-slate-200 text-slate-500'
                        )}>
                          {e.position || '—'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-900 truncate">{names}</div>
                          <div className="text-xs text-slate-500">{team?.name} ({team?.code})</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-crimson">{e.points ?? 0} pts</div>
                          {e.grade && <div className="text-xs text-slate-500">Grade {e.grade}</div>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
