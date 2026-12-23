import { useState } from 'react';
import { motion } from 'framer-motion';
import { useData } from '../../contexts/DataContext';
import clsx from 'clsx';

export default function Leaderboard() {
  const { teamStandings, individualStandings, sections } = useData();
  const [mode, setMode] = useState<'teams' | 'individuals'>('teams');
  const [division, setDivision] = useState('overall');

  // For simplicity overall only in demo; division filter can extend
  const standings = mode === 'teams' ? teamStandings : individualStandings;
  const top3 = standings.slice(0, 3);
  const rest = standings.slice(3);

  const podiumOrder = [1, 0, 2]; // visual: 2nd, 1st, 3rd
  const heights = ['h-28', 'h-36', 'h-24'];
  const colors = ['bg-slate-300', 'bg-amber-400', 'bg-amber-700/80'];
  const labels = ['2nd', '1st', '3rd'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Overall Leaderboard</h1>
        <div className="flex gap-2">
          <div className="flex bg-slate-100 rounded-full p-1">
            {(['teams', 'individuals'] as const).map(m => (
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
        </div>
      </div>

      {/* Podium */}
      {top3.length > 0 && (
        <div className="flex items-end justify-center gap-3 sm:gap-6 py-8">
          {podiumOrder.map((idx, visualIdx) => {
            const s = top3[idx];
            if (!s) return <div key={visualIdx} className="w-24 sm:w-32" />;
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: visualIdx * 0.1 }}
                className="flex flex-col items-center"
              >
                <div className="text-center mb-2">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-lg font-bold text-slate-700 shadow-md mx-auto">
                    {s.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="mt-2 font-semibold text-slate-900 text-sm sm:text-base max-w-[100px] truncate">{s.name}</div>
                  {s.teamCode && <div className="text-xs text-slate-500">{s.teamCode}</div>}
                  <div className="text-crimson font-bold mt-0.5">{s.points} pts</div>
                </div>
                <div className={clsx(
                  'w-20 sm:w-28 rounded-t-xl flex items-start justify-center pt-2 text-white font-bold text-sm',
                  heights[visualIdx],
                  colors[visualIdx]
                )}>
                  {labels[visualIdx]}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Rest of ranking */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-200">
          <div className="col-span-1">#</div>
          <div className="col-span-5">Name</div>
          <div className="col-span-3 hidden sm:block">Team</div>
          <div className="col-span-3 sm:col-span-2 text-right">Points</div>
          <div className="col-span-3 sm:col-span-1 text-right hidden sm:block">1sts</div>
        </div>
        {rest.map((s, i) => (
          <div
            key={s.id}
            className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-slate-100 last:border-0 items-center hover:bg-slate-50/50 transition text-sm"
          >
            <div className="col-span-1 font-semibold text-slate-400">{s.rank}</div>
            <div className="col-span-5 font-medium text-slate-900 truncate">{s.name}</div>
            <div className="col-span-3 hidden sm:block text-slate-500">{s.teamCode || s.teamName || '—'}</div>
            <div className="col-span-3 sm:col-span-2 text-right font-semibold text-crimson">{s.points}</div>
            <div className="col-span-1 text-right text-slate-500 hidden sm:block">{s.firsts}</div>
          </div>
        ))}
        {standings.length === 0 && (
          <div className="py-12 text-center text-slate-400">No results published yet.</div>
        )}
      </div>
    </div>
  );
}
