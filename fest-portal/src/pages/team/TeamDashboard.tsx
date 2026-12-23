import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

export default function TeamDashboard() {
  const { profile } = useAuth();
  const { teams, candidates, programmes } = useData();
  // In real app, teamId comes from profile
  const team = teams[0];
  const roster = candidates.filter(c => c.teamId === team?.id);
  const openProgrammes = programmes.filter(p => p.registrationOpen);

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Team Leader Console</h1>
      <p className="text-slate-500 text-sm">Signed in as {profile?.email || 'Team Leader'} · Managing {team?.name}</p>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Team Roster</h2>
        <div className="space-y-2">
          {roster.map(c => (
            <div key={c.id} className="flex items-center gap-3 text-sm py-1.5 border-b border-slate-50 last:border-0">
              <span className="font-mono text-slate-400 w-10">{c.chestNo}</span>
              <span className="font-medium flex-1">{c.name}</span>
              <span className="text-xs bg-slate-100 px-2 py-0.5 rounded">{c.section}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Open Programmes for Registration</h2>
        {openProgrammes.length === 0 ? (
          <p className="text-slate-400 text-sm">No programmes currently open for registration.</p>
        ) : (
          <div className="space-y-2">
            {openProgrammes.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0 text-sm">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.type} · Slot limit {p.slotLimit}</div>
                </div>
                <button className="px-3 py-1.5 rounded-full bg-crimson/10 text-crimson text-xs font-medium hover:bg-crimson/20 transition">
                  Register
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-sm text-amber-800">
        Full registration validation (quotas, section eligibility, max items per candidate) is implemented in the data layer and can be wired to Firestore write rules. Photo upload for gallery moderation is available in the full Firebase version.
      </div>
    </div>
  );
}
