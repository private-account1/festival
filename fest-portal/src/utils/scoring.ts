import type { ContestantEntry, Candidate, Team, Programme, Standing, FestivalSettings } from '../types';

export function computePoints(
  position: 1 | 2 | 3 | null | undefined,
  grade: 'A' | 'B' | null | undefined,
  type: 'individual' | 'group',
  scoring: FestivalSettings['scoring']
): number {
  const table = type === 'individual' ? scoring.individual : scoring.group;
  let pts = 0;
  if (position === 1) pts += table.first;
  else if (position === 2) pts += table.second;
  else if (position === 3) pts += table.third;
  if (grade === 'A') pts += table.gradeA;
  else if (grade === 'B') pts += table.gradeB;
  return pts;
}

export function computeTeamStandings(
  entries: ContestantEntry[],
  teams: Team[],
  programmes: Programme[],
  settings: FestivalSettings,
  sectionFilter?: string
): Standing[] {
  const map = new Map<string, Standing>();

  teams.forEach(t => {
    map.set(t.id, {
      id: t.id,
      name: t.name,
      teamId: t.id,
      teamName: t.name,
      teamCode: t.code,
      points: 0,
      firsts: 0,
      seconds: 0,
      thirds: 0,
      gradeAs: 0,
      rank: 0,
    });
  });

  const progMap = new Map(programmes.map(p => [p.id, p]));

  entries.filter(e => e.published).forEach(entry => {
    const prog = progMap.get(entry.programmeId);
    if (!prog) return;
    if (sectionFilter && prog.sectionId !== sectionFilter) return;

    const standing = map.get(entry.teamId);
    if (!standing) return;

    const pts = entry.points ?? computePoints(entry.position, entry.grade, prog.type, settings.scoring);
    standing.points += pts;
    if (entry.position === 1) standing.firsts += 1;
    if (entry.position === 2) standing.seconds += 1;
    if (entry.position === 3) standing.thirds += 1;
    if (entry.grade === 'A') standing.gradeAs += 1;
  });

  const list = Array.from(map.values()).filter(s => s.points > 0 || true);
  list.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.firsts !== a.firsts) return b.firsts - a.firsts;
    if (b.gradeAs !== a.gradeAs) return b.gradeAs - a.gradeAs;
    if (b.seconds !== a.seconds) return b.seconds - a.seconds;
    return a.name.localeCompare(b.name);
  });

  list.forEach((s, i) => { s.rank = i + 1; });
  return list;
}

export function computeIndividualStandings(
  entries: ContestantEntry[],
  candidates: Candidate[],
  teams: Team[],
  programmes: Programme[],
  settings: FestivalSettings,
  sectionFilter?: string
): Standing[] {
  const map = new Map<string, Standing>();
  const teamMap = new Map(teams.map(t => [t.id, t]));
  const progMap = new Map(programmes.map(p => [p.id, p]));
  const candMap = new Map(candidates.map(c => [c.id, c]));

  candidates.forEach(c => {
    const team = teamMap.get(c.teamId);
    map.set(c.id, {
      id: c.id,
      name: c.name,
      teamId: c.teamId,
      teamName: team?.name,
      teamCode: team?.code,
      points: 0,
      firsts: 0,
      seconds: 0,
      thirds: 0,
      gradeAs: 0,
      rank: 0,
    });
  });

  entries.filter(e => e.published).forEach(entry => {
    const prog = progMap.get(entry.programmeId);
    if (!prog || prog.type !== 'individual') return; // Individuals only for individual champions
    if (sectionFilter && prog.sectionId !== sectionFilter) return;

    entry.candidateIds.forEach(cid => {
      const standing = map.get(cid);
      if (!standing) return;
      const pts = entry.points ?? computePoints(entry.position, entry.grade, prog.type, settings.scoring);
      standing.points += pts;
      if (entry.position === 1) standing.firsts += 1;
      if (entry.position === 2) standing.seconds += 1;
      if (entry.position === 3) standing.thirds += 1;
      if (entry.grade === 'A') standing.gradeAs += 1;
    });
  });

  const list = Array.from(map.values());
  list.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.firsts !== a.firsts) return b.firsts - a.firsts;
    if (b.gradeAs !== a.gradeAs) return b.gradeAs - a.gradeAs;
    if (b.seconds !== a.seconds) return b.seconds - a.seconds;
    return a.name.localeCompare(b.name);
  });

  list.forEach((s, i) => { s.rank = i + 1; });
  return list;
}
