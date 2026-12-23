import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import clsx from 'clsx';

export default function SectionLeaderboard() {
  const { sections, getSectionStandings } = useData();
  const [sectionId, setSectionId] = useState(sections[0]?.id || '');
  const [mode, setMode] = useState<'team' | 'individual'>('team');

  const standings = getSectionStandings(sectionId, mode);
  const top3 = standings.slice(0, 3);
  const rest = standings.slice(3);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Section Leaderboard</h1>

      <div className="flex flex-wrap gap-2">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setSectionId(s.id)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium transition',
              sectionId === s.id ? 'bg-crimson text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="flex bg-slate-100 rounded-full p-1 w-fit">
        {(['team', 'individual'] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium capitalize transition',
              mode === m ? 'bg-white text-crimson shadow-sm' : 'text-slate-600'
            )}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Compact ranking list */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {standings.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No published results for this section.</div>
        ) : (
          standings.map((s) => (
            <div
              key={s.id}
              className="flex items-center gap-4 px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50/50"
            >
              <div className={clsx(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                s.rank === 1 ? 'bg-amber-400 text-white' :
                s.rank === 2 ? 'bg-slate-300 text-slate-700' :
                s.rank === 3 ? 'bg-amber-700/80 text-white' :
                'bg-slate-100 text-slate-500'
              )}>
                {s.rank}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-900 truncate">{s.name}</div>
                {s.teamCode && <div className="text-xs text-slate-500">{s.teamCode}</div>}
              </div>
              <div className="font-semibold text-crimson">{s.points} pts</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
