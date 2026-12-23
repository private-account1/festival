import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type {
  FestivalSettings, Team, Candidate, Programme, ContestantEntry,
  ScheduleEntry, GalleryPhoto, Discipline, Section, Standing
} from '../types';
import { computeTeamStandings, computeIndividualStandings } from '../utils/scoring';

// ========== DEFAULT / DEMO DATA ==========
const defaultSettings: FestivalSettings = {
  id: 'settings',
  festName: 'Aetherium Science & Arts Fest 2026',
  tagline: 'Igniting Curiosity · Celebrating Excellence',
  theme: 'Cosmos & Creativity',
  logoUrl: '',
  startDate: '2026-01-15',
  endDate: '2026-01-17',
  countdownTimestamp: new Date('2026-01-15T09:00:00').getTime(),
  venue: 'Central Auditorium & Campus Grounds',
  publicDashboardVisible: true,
  publicResultsVisible: true,
  scoring: {
    individual: { first: 5, second: 3, third: 1, gradeA: 2, gradeB: 1 },
    group: { first: 10, second: 6, third: 3, gradeA: 3, gradeB: 1 },
  },
  participationCaps: { maxItemsPerCandidate: 4, maxEntriesPerTeam: 2 },
  certificate: {
    title: 'Certificate of Merit',
    organizer: 'Aetherium Fest Committee',
    sealText: 'Official Seal',
    signatureLabel: 'Chief Coordinator',
    motto: 'Excellence Through Participation',
  },
  adminEmails: ['admin@example.com'],
};

const defaultTeams: Team[] = [
  { id: 't1', name: 'Orion', code: 'ORN', motto: 'Reach for the Stars', color: '#DC1E1E' },
  { id: 't2', name: 'Nova', code: 'NVA', motto: 'Shine Bright', color: '#3B82F6' },
  { id: 't3', name: 'Quasar', code: 'QSR', motto: 'Beyond Limits', color: '#10B981' },
  { id: 't4', name: 'Pulsar', code: 'PLS', motto: 'Rhythm of Science', color: '#F59E0B' },
];

const defaultCandidates: Candidate[] = [
  { id: 'c1', name: 'Aarav Menon', chestNo: '101', teamId: 't1', section: 'Senior' },
  { id: 'c2', name: 'Diya Nair', chestNo: '102', teamId: 't1', section: 'Senior' },
  { id: 'c3', name: 'Kabir Shah', chestNo: '201', teamId: 't2', section: 'Senior' },
  { id: 'c4', name: 'Meera Pillai', chestNo: '202', teamId: 't2', section: 'Junior' },
  { id: 'c5', name: 'Rohan Das', chestNo: '301', teamId: 't3', section: 'Senior' },
  { id: 'c6', name: 'Ananya Iyer', chestNo: '302', teamId: 't3', section: 'Junior' },
  { id: 'c7', name: 'Vivaan Rao', chestNo: '401', teamId: 't4', section: 'Senior' },
  { id: 'c8', name: 'Sana Krishnan', chestNo: '402', teamId: 't4', section: 'Junior' },
];

const defaultDisciplines: Discipline[] = [
  { id: 'd1', name: 'Literary', order: 1 },
  { id: 'd2', name: 'Fine Arts', order: 2 },
  { id: 'd3', name: 'Performing Arts', order: 3 },
  { id: 'd4', name: 'Science & Tech', order: 4 },
];

const defaultSections: Section[] = [
  { id: 's1', name: 'Senior', order: 1 },
  { id: 's2', name: 'Junior', order: 2 },
  { id: 's3', name: 'General', order: 3 },
];

const defaultProgrammes: Programme[] = [
  { id: 'p1', name: 'Elocution (English)', disciplineId: 'd1', sectionId: 's1', type: 'individual', stage: 'Main Hall', scheduleTime: '2026-01-15T10:00:00', date: '2026-01-15', slotLimit: 12, registrationOpen: false, published: true },
  { id: 'p2', name: 'Painting', disciplineId: 'd2', sectionId: 's2', type: 'individual', stage: 'Art Studio', scheduleTime: '2026-01-15T11:00:00', date: '2026-01-15', slotLimit: 20, registrationOpen: true, published: true },
  { id: 'p3', name: 'Group Dance', disciplineId: 'd3', sectionId: 's3', type: 'group', stage: 'Open Stage', scheduleTime: '2026-01-16T14:00:00', date: '2026-01-16', slotLimit: 8, groupSize: 6, registrationOpen: true, published: true },
  { id: 'p4', name: 'Quiz', disciplineId: 'd4', sectionId: 's1', type: 'group', stage: 'Seminar Hall', scheduleTime: '2026-01-16T10:00:00', date: '2026-01-16', slotLimit: 10, groupSize: 3, registrationOpen: false, published: true },
  { id: 'p5', name: 'Story Writing', disciplineId: 'd1', sectionId: 's2', type: 'individual', stage: 'Library', scheduleTime: '2026-01-17T09:30:00', date: '2026-01-17', slotLimit: 15, registrationOpen: true, published: false },
];

const defaultEntries: ContestantEntry[] = [
  { id: 'e1', programmeId: 'p1', teamId: 't1', candidateIds: ['c1'], position: 1, grade: 'A', points: 7, published: true },
  { id: 'e2', programmeId: 'p1', teamId: 't2', candidateIds: ['c3'], position: 2, grade: 'A', points: 5, published: true },
  { id: 'e3', programmeId: 'p1', teamId: 't3', candidateIds: ['c5'], position: 3, grade: 'B', points: 2, published: true },
  { id: 'e4', programmeId: 'p2', teamId: 't2', candidateIds: ['c4'], position: 1, grade: 'A', points: 7, published: true },
  { id: 'e5', programmeId: 'p2', teamId: 't4', candidateIds: ['c8'], position: 2, grade: null, points: 3, published: true },
  { id: 'e6', programmeId: 'p3', teamId: 't1', candidateIds: ['c1', 'c2'], position: 1, grade: 'A', points: 13, published: true },
  { id: 'e7', programmeId: 'p3', teamId: 't3', candidateIds: ['c5', 'c6'], position: 2, grade: 'B', points: 7, published: true },
  { id: 'e8', programmeId: 'p4', teamId: 't2', candidateIds: ['c3'], position: 1, grade: 'A', points: 13, published: true },
  { id: 'e9', programmeId: 'p4', teamId: 't4', candidateIds: ['c7'], position: 2, grade: null, points: 6, published: true },
];

const defaultSchedules: ScheduleEntry[] = defaultProgrammes.map((p, i) => ({
  id: `sch${i}`,
  programmeId: p.id,
  day: p.date,
  time: p.scheduleTime.split('T')[1]?.slice(0, 5) || '10:00',
  stage: p.stage,
  order: i + 1,
}));

const defaultGallery: GalleryPhoto[] = [
  { id: 'g1', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', caption: 'Opening Ceremony', category: 'Events', uploadedBy: 'admin', status: 'approved', createdAt: Date.now() - 100000 },
  { id: 'g2', url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800', caption: 'Stage Performance', category: 'Performances', uploadedBy: 'admin', status: 'approved', createdAt: Date.now() - 90000 },
  { id: 'g3', url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800', caption: 'Science Exhibition', category: 'Exhibits', uploadedBy: 'team', status: 'approved', createdAt: Date.now() - 80000 },
];

interface DataContextType {
  settings: FestivalSettings;
  setSettings: (s: FestivalSettings) => void;
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  candidates: Candidate[];
  setCandidates: React.Dispatch<React.SetStateAction<Candidate[]>>;
  programmes: Programme[];
  setProgrammes: React.Dispatch<React.SetStateAction<Programme[]>>;
  entries: ContestantEntry[];
  setEntries: React.Dispatch<React.SetStateAction<ContestantEntry[]>>;
  schedules: ScheduleEntry[];
  setSchedules: React.Dispatch<React.SetStateAction<ScheduleEntry[]>>;
  gallery: GalleryPhoto[];
  setGallery: React.Dispatch<React.SetStateAction<GalleryPhoto[]>>;
  disciplines: Discipline[];
  sections: Section[];
  teamStandings: Standing[];
  individualStandings: Standing[];
  getSectionStandings: (sectionId: string, mode: 'team' | 'individual') => Standing[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<FestivalSettings>(() => {
    const saved = localStorage.getItem('fest_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('fest_teams');
    return saved ? JSON.parse(saved) : defaultTeams;
  });
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem('fest_candidates');
    return saved ? JSON.parse(saved) : defaultCandidates;
  });
  const [programmes, setProgrammes] = useState<Programme[]>(() => {
    const saved = localStorage.getItem('fest_programmes');
    return saved ? JSON.parse(saved) : defaultProgrammes;
  });
  const [entries, setEntries] = useState<ContestantEntry[]>(() => {
    const saved = localStorage.getItem('fest_entries');
    return saved ? JSON.parse(saved) : defaultEntries;
  });
  const [schedules, setSchedules] = useState<ScheduleEntry[]>(() => {
    const saved = localStorage.getItem('fest_schedules');
    return saved ? JSON.parse(saved) : defaultSchedules;
  });
  const [gallery, setGallery] = useState<GalleryPhoto[]>(() => {
    const saved = localStorage.getItem('fest_gallery');
    return saved ? JSON.parse(saved) : defaultGallery;
  });
  const [disciplines] = useState(defaultDisciplines);
  const [sections] = useState(defaultSections);

  // Persist
  useEffect(() => { localStorage.setItem('fest_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('fest_teams', JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem('fest_candidates', JSON.stringify(candidates)); }, [candidates]);
  useEffect(() => { localStorage.setItem('fest_programmes', JSON.stringify(programmes)); }, [programmes]);
  useEffect(() => { localStorage.setItem('fest_entries', JSON.stringify(entries)); }, [entries]);
  useEffect(() => { localStorage.setItem('fest_schedules', JSON.stringify(schedules)); }, [schedules]);
  useEffect(() => { localStorage.setItem('fest_gallery', JSON.stringify(gallery)); }, [gallery]);

  const teamStandings = useMemo(
    () => computeTeamStandings(entries, teams, programmes, settings),
    [entries, teams, programmes, settings]
  );

  const individualStandings = useMemo(
    () => computeIndividualStandings(entries, candidates, teams, programmes, settings),
    [entries, candidates, teams, programmes, settings]
  );

  const getSectionStandings = (sectionId: string, mode: 'team' | 'individual') => {
    if (mode === 'team') return computeTeamStandings(entries, teams, programmes, settings, sectionId);
    return computeIndividualStandings(entries, candidates, teams, programmes, settings, sectionId);
  };

  return (
    <DataContext.Provider value={{
      settings, setSettings,
      teams, setTeams,
      candidates, setCandidates,
      programmes, setProgrammes,
      entries, setEntries,
      schedules, setSchedules,
      gallery, setGallery,
      disciplines, sections,
      teamStandings, individualStandings,
      getSectionStandings,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
