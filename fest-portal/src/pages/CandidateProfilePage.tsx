import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, Trophy, Target, Award, BarChart3 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useMemo } from 'react';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

export default function CandidateProfilePage() {
  const { id } = useParams();
  const { candidates, teams, programmes, entries, individualStandings, settings, sections, disciplines } = useData();

  const candidate = candidates.find(c => c.id === id);
  const team = candidate ? teams.find(t => t.id === candidate.teamId) : null;
  const standing = individualStandings.find(s => s.id === id);

  const participated = useMemo(() => {
    if (!candidate) return [];
    return entries
      .filter(e => e.candidateIds.includes(candidate.id))
      .map(e => {
        const prog = programmes.find(p => p.id === e.programmeId);
        return { entry: e, programme: prog };
      })
      .filter(x => x.programme);
  }, [candidate, entries, programmes]);

  const kpis = {
    totalPoints: standing?.points ?? 0,
    programmes: participated.length,
    avgScore: participated.length ? Math.round((standing?.points ?? 0) / participated.length * 10) / 10 : 0,
    wins: standing?.firsts ?? 0,
  };

  const downloadCertificate = (progName: string, rank: number | null | undefined, grade: string | null | undefined, points: number) => {
    if (!candidate || !rank || points <= 0) return;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // Border
    doc.setDrawColor(176, 0, 0);
    doc.setLineWidth(1.5);
    doc.rect(8, 8, w - 16, h - 16);
    doc.setLineWidth(0.5);
    doc.rect(11, 11, w - 22, h - 22);

    // Header
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(settings.certificate.organizer, w / 2, 22, { align: 'center' });
    doc.setFontSize(22);
    doc.setTextColor(176, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(settings.certificate.title, w / 2, 34, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.setFont('helvetica', 'italic');
    doc.text(settings.certificate.motto, w / 2, 42, { align: 'center' });

    // Body
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(40);
    doc.text('This is to certify that', w / 2, 58, { align: 'center' });
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20);
    doc.text(candidate.name, w / 2, 70, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60);
    doc.text(`Chest No. ${candidate.chestNo}  ·  ${team?.name || ''} (${team?.code || ''})  ·  ${candidate.section}`, w / 2, 80, { align: 'center' });
    doc.text(`has been awarded  Rank ${rank}${grade ? `  ·  Grade ${grade}` : ''}  with ${points} points`, w / 2, 92, { align: 'center' });
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(176, 0, 0);
    // Clean programme name (remove category suffix like (A))
    const cleanName = progName.replace(/\s*\([A-Za-z0-9]+\)$/, '').trim();
    doc.text(cleanName, w / 2, 105, { align: 'center' });

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(`${settings.festName}`, w / 2, h - 28, { align: 'center' });
    doc.text(`${settings.startDate} – ${settings.endDate}  ·  ${settings.venue}`, w / 2, h - 22, { align: 'center' });
    doc.text(settings.certificate.signatureLabel, w - 40, h - 35, { align: 'center' });
    doc.line(w - 60, h - 38, w - 20, h - 38);

    doc.save(`Certificate_${candidate.name.replace(/\s+/g, '_')}_${cleanName.replace(/\s+/g, '_')}.pdf`);
    toast.success('Certificate downloaded');
  };

  if (!candidate) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Candidate not found.</p>
        <Link to="/results/candidates" className="text-crimson mt-2 inline-block">← Back to directory</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Link to="/results/candidates" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-crimson">
        <ArrowLeft className="w-4 h-4" /> Back to directory
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-crimson to-crimson-dark flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {candidate.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900">{candidate.name}</h1>
              {standing && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-sm font-semibold">
                  Rank #{standing.rank}
                </span>
              )}
            </div>
            <p className="text-slate-500 mt-1">
              Chest #{candidate.chestNo} · {team?.name} ({team?.code}) · {candidate.section}
            </p>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { label: 'Total Points', value: kpis.totalPoints, icon: Trophy, color: 'text-crimson bg-red-50' },
            { label: 'Programmes', value: kpis.programmes, icon: Target, color: 'text-blue-600 bg-blue-50' },
            { label: 'Avg Score', value: kpis.avgScore, icon: BarChart3, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Wins (1st)', value: kpis.wins, icon: Award, color: 'text-amber-600 bg-amber-50' },
          ].map(k => (
            <div key={k.label} className="rounded-2xl border border-slate-100 p-3">
              <div className={`w-8 h-8 rounded-lg ${k.color} flex items-center justify-center mb-2`}>
                <k.icon className="w-4 h-4" />
              </div>
              <div className="text-xl font-bold text-slate-900">{k.value}</div>
              <div className="text-xs text-slate-500">{k.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Programmes participated */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900 mb-4">Programmes Participated</h2>
        <div className="space-y-2">
          {participated.length === 0 && (
            <p className="text-slate-400 text-sm py-4 text-center">No programme entries found.</p>
          )}
          {participated.map(({ entry, programme }) => {
            if (!programme) return null;
            const isPublished = entry.published;
            const pts = entry.points ?? 0;
            const canCert = isPublished && pts > 0 && entry.position;

            return (
              <div
                key={entry.id}
                className="group relative flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-crimson/20 hover:bg-slate-50/50 transition"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 truncate">{programme.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {!isPublished ? (
                      <span className="text-amber-600">Pending</span>
                    ) : pts === 0 ? (
                      <span className="text-slate-400">No points</span>
                    ) : (
                      <>
                        Rank {entry.position} · Grade {entry.grade || '—'} · {pts} pts
                      </>
                    )}
                  </div>
                </div>
                {canCert && (
                  <button
                    onClick={() => downloadCertificate(programme.name, entry.position, entry.grade, pts)}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition px-3 py-1.5 rounded-full bg-crimson text-white text-xs font-medium flex items-center gap-1 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" /> Certificate
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
