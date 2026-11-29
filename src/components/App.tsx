import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Scale,
  DollarSign,
  Award,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  MapPin,
  Download,
  Upload,
  Star,
  Server,
  Mail,
  SlidersHorizontal,
  Cloud,
} from 'lucide-react';
import schoolsData from '../data/schools.json';
import { SEED_PRE_LAW_MILESTONES } from '../data/seedTimeline';
import {
  classifyAdmissionChance,
  estimateScholarshipAndCOA,
  LawSchool,
} from '../types/lawSchool';
import {
  AdmissionsOutreachLog,
  ApplicationStatus,
  CandidateProfile,
  MilestoneStatus,
  OutreachStatus,
  PreLawMilestone,
} from '../types/applicant';
import {
  matchesRegionTierTab,
  RegionTierFilter,
  RegionTierTabs,
} from './RegionTierTabs';
import { FilterBar, FilterState, SortField } from './FilterBar';
import { SchoolTable } from './SchoolTable';
import { SchoolDetailDrawer } from './SchoolDetailDrawer';
import { ScholarshipModelerTab } from './ScholarshipModelerTab';
import { OutcomesComparisonTab } from './OutcomesComparisonTab';
import { PreLawRoadmapTab } from './PreLawRoadmapTab';
import { EmailTemplateModal, getLocalIsoDate } from './EmailTemplateModal';
import { CloudSyncModal } from './CloudSyncModal';
import {
  CloudSyncConfig,
  pullCloudSyncGist,
  pushCloudSyncGist,
} from '../utils/cloudSync';
import { anonymizeDemoCopy, IS_DEMO_MODE } from '../utils/demoMode';

type MainWorkspaceTab = 'schools' | 'scholarships' | 'outcomes' | 'roadmap';

const STORAGE_PREFIX = IS_DEMO_MODE ? 'demo_' : '';
const STORAGE_KEYS = {
  PROFILE: `${STORAGE_PREFIX}law2029_candidate_profile_v1`,
  FAVORITES: `${STORAGE_PREFIX}law2029_favorite_schools_v1`,
  COMPARISON: `${STORAGE_PREFIX}law2029_comparison_schools_v1`,
  CUSTOM_GRANTS: `${STORAGE_PREFIX}law2029_custom_grants_v1`,
  APP_STATUSES: `${STORAGE_PREFIX}law2029_app_statuses_v1`,
  NOTES: `${STORAGE_PREFIX}law2029_school_notes_v1`,
  MILESTONES: `${STORAGE_PREFIX}law2029_prelaw_milestones_v1`,
  PREP_BUDGET: `${STORAGE_PREFIX}law2029_prep_budget_v1`,
  OUTREACH: `${STORAGE_PREFIX}law2029_outreach_logs_v1`,
  CLOUD_SYNC: `${STORAGE_PREFIX}law2029_cloud_sync_config_v1`,
};

const getStore = (): Storage => (IS_DEMO_MODE ? sessionStorage : localStorage);

const BASE_PRE_LAW_MILESTONES: PreLawMilestone[] = IS_DEMO_MODE
  ? SEED_PRE_LAW_MILESTONES.map((m) => ({
      ...m,
      title: anonymizeDemoCopy(m.title),
      notes: m.notes ? anonymizeDemoCopy(m.notes) : m.notes,
    }))
  : SEED_PRE_LAW_MILESTONES;

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  stateCode: 'ALL',
  admissionChance: 'ALL',
  careerTrack: 'ALL',
  maxThreeYearNetDebt: 330000,
  withinFourHours: false,
  noConditionalScholarshipsOnly: false,
  favoritesOnly: false,
  sortBy: 'favorites',
  sortAsc: true,
};

const DEFAULT_CANDIDATE_PROFILE: CandidateProfile = IS_DEMO_MODE
  ? {
      candidateName: 'Jordan Taylor',
      undergradSchool: 'Eastern PA University',
      undergradMajor: 'Political Science',
      gradYear: 2029,
      targetEntryTerm: '2029',
      lsatScore: 165,
      diagnosticLsatScore: 156,
      cumulativeGpa: 3.78,
      lsacAccountNumber: 'L59001234',
      candidateEmail: 'jordan.taylor2029@example.com',
      candidatePhone: '(215) 555-0192',
      homeBaseCity: 'Greater Philadelphia, PA',
      careerInterestPrimary:
        'Public Interest, Government Policy, Clerkships & Broad Legal Exploration',
      annualFamilyContribution: 0,
    }
  : {
      candidateName: 'Kate Vickers',
      undergradSchool: 'Moravian University',
      undergradMajor: 'Political Science',
      gradYear: 2029,
      targetEntryTerm: '2029',
      lsatScore: 165,
      diagnosticLsatScore: 156,
      cumulativeGpa: 3.78,
      lsacAccountNumber: 'L59202914',
      candidateEmail: 'kate.vickers2029@example.com',
      candidatePhone: '(610) 555-0192',
      homeBaseCity: 'Delco / Bethlehem, PA',
      careerInterestPrimary:
        'Public Interest, Government Policy, Clerkships & Broad Legal Exploration',
      annualFamilyContribution: 0,
    };

const INITIAL_FAVORITE_SCHOOL_IDS: string[] = [
  'villanova-widger',
  'temple-beasley',
  'penn-carey',
  'georgetown-gulc',
  'gw-law',
  'psu-dickinson',
  'maryland-carey',
  'fordham-law',
];

const INITIAL_COMPARISON_SCHOOL_IDS: string[] = [
  'penn-carey',
  'villanova-widger',
  'temple-beasley',
  'georgetown-gulc',
];

const INITIAL_OUTREACH_LOGS: AdmissionsOutreachLog[] = [
  {
    id: 'seed-outreach-1',
    schoolId: 'villanova-widger',
    schoolName: 'Villanova University Charles Widger School of Law',
    recipientName: 'Villanova Law Office of Admissions',
    recipientEmail: 'admissions@law.villanova.edu',
    dateSent: '2026-11-10',
    category: 'Campus Visit & 1L Class Observation',
    status: 'Sent',
    subjectLine: IS_DEMO_MODE
      ? 'Prospective Fall 2029 Applicant Campus Visit & 1L Class Observation — Jordan Taylor'
      : 'Prospective Fall 2029 Applicant Campus Visit & 1L Class Observation — Kate Vickers',
    bodyText:
      'Inquired about observing a 1L Constitutional Law or Civil Procedure class and learning more about the Girard-diCarlo Public Interest Scholars program and CARES Clinic.',
  },
  {
    id: 'seed-outreach-2',
    schoolId: 'georgetown-gulc',
    schoolName: 'Georgetown University Law Center (GULC)',
    recipientName: 'Georgetown Law Office of Admissions',
    recipientEmail: 'lawadmis@georgetown.edu',
    dateSent: '2026-11-15',
    category: 'Public Interest / Clinic Inquiry',
    status: 'Sent',
    subjectLine: IS_DEMO_MODE
      ? 'Prospective Applicant Inquiry: Public Interest Fellowships & Clinics at Georgetown University Law Center (GULC) — Jordan Taylor'
      : 'Prospective Applicant Inquiry: Public Interest Fellowships & Clinics at Georgetown University Law Center (GULC) — Kate Vickers',
    bodyText:
      'Inquired about the Blume Public Interest Law Scholars application timeline and Capitol Hill legislative clinic opportunities for a Political Science major.',
  },
];

function mergeMilestonesWithSeed(
  saved: PreLawMilestone[]
): PreLawMilestone[] {
  const savedById = new Map(saved.map((m) => [m.id, m]));
  const merged = BASE_PRE_LAW_MILESTONES.map((seed) =>
    savedById.has(seed.id) ? savedById.get(seed.id)! : seed
  );
  const customOnly = saved.filter(
    (m) => !BASE_PRE_LAW_MILESTONES.some((seed) => seed.id === m.id)
  );
  return [...merged, ...customOnly];
}

export const App: React.FC = () => {
  const schools = schoolsData as LawSchool[];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<MainWorkspaceTab>('schools');
  const [selectedRegionTab, setSelectedRegionTab] =
    useState<RegionTierFilter>('ALL');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [drawerSchool, setDrawerSchool] = useState<LawSchool | null>(null);
  const [modalSchool, setModalSchool] = useState<LawSchool | null>(null);
  const [modalTemplateId, setModalTemplateId] = useState<string | undefined>(
    undefined
  );
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [lanSyncStatus, setLanSyncStatus] = useState<
    'connecting' | 'synced' | 'local-only'
  >(IS_DEMO_MODE ? 'local-only' : 'connecting');
  const [cloudSyncStatus, setCloudSyncStatus] = useState<
    'unconfigured' | 'synced' | 'syncing' | 'error'
  >('unconfigured');
  const [lastCloudSyncTime, setLastCloudSyncTime] = useState<string | null>(
    null
  );
  const hydratedFromServerRef = useRef(false);
  const hydratedFromCloudRef = useRef(false);

  useEffect(() => {
    if (IS_DEMO_MODE) {
      document.title =
        'Class of 2029 Law School Choice & ABA 509 Simulator (Interactive Demo)';
    }
  }, []);

  const [cloudConfig, setCloudConfig] = useState<CloudSyncConfig>(() => {
    if (IS_DEMO_MODE) return { gistId: '', githubToken: '', autoSync: false };
    try {
      const saved = getStore().getItem(STORAGE_KEYS.CLOUD_SYNC);
      return saved
        ? JSON.parse(saved)
        : { gistId: '', githubToken: '', autoSync: true };
    } catch {
      return { gistId: '', githubToken: '', autoSync: true };
    }
  });

  // Persisted State
  const [profile, setProfile] = useState<CandidateProfile>(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : DEFAULT_CANDIDATE_PROFILE;
    } catch {
      return DEFAULT_CANDIDATE_PROFILE;
    }
  });

  const [favoriteSchoolIds, setFavoriteSchoolIds] = useState<string[]>(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : INITIAL_FAVORITE_SCHOOL_IDS;
    } catch {
      return INITIAL_FAVORITE_SCHOOL_IDS;
    }
  });

  const [comparisonSchoolIds, setComparisonSchoolIds] = useState<string[]>(
    () => {
      try {
        const saved = getStore().getItem(STORAGE_KEYS.COMPARISON);
        return saved ? JSON.parse(saved) : INITIAL_COMPARISON_SCHOOL_IDS;
      } catch {
        return INITIAL_COMPARISON_SCHOOL_IDS;
      }
    }
  );

  const [customGrantOverrides, setCustomGrantOverrides] = useState<
    Record<string, number>
  >(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.CUSTOM_GRANTS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [applicationStatuses, setApplicationStatuses] = useState<
    Record<string, ApplicationStatus>
  >(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.APP_STATUSES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customNotes, setCustomNotes] = useState<Record<string, string>>(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.NOTES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [milestones, setMilestones] = useState<PreLawMilestone[]>(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.MILESTONES);
      if (!saved) return BASE_PRE_LAW_MILESTONES;
      return mergeMilestonesWithSeed(JSON.parse(saved));
    } catch {
      return BASE_PRE_LAW_MILESTONES;
    }
  });

  const [prepBudgetCeiling, setPrepBudgetCeiling] = useState<number>(() => {
    try {
      const saved = getStore().getItem(STORAGE_KEYS.PREP_BUDGET);
      return saved ? Number(saved) : 2500;
    } catch {
      return 2500;
    }
  });

  const [outreachLogs, setOutreachLogs] = useState<AdmissionsOutreachLog[]>(
    () => {
      try {
        const saved = getStore().getItem(STORAGE_KEYS.OUTREACH);
        return saved ? JSON.parse(saved) : INITIAL_OUTREACH_LOGS;
      } catch {
        return INITIAL_OUTREACH_LOGS;
      }
    }
  );

  const applyRemoteStatePayload = (s: Record<string, unknown>) => {
    if (s.profile) setProfile(s.profile as CandidateProfile);
    if (Array.isArray(s.favoriteSchoolIds))
      setFavoriteSchoolIds(s.favoriteSchoolIds as string[]);
    if (Array.isArray(s.comparisonSchoolIds))
      setComparisonSchoolIds(s.comparisonSchoolIds as string[]);
    if (s.customGrantOverrides && typeof s.customGrantOverrides === 'object')
      setCustomGrantOverrides(
        s.customGrantOverrides as Record<string, number>
      );
    if (s.applicationStatuses && typeof s.applicationStatuses === 'object')
      setApplicationStatuses(
        s.applicationStatuses as Record<string, ApplicationStatus>
      );
    if (s.customNotes && typeof s.customNotes === 'object')
      setCustomNotes(s.customNotes as Record<string, string>);
    if (Array.isArray(s.milestones))
      setMilestones(
        mergeMilestonesWithSeed(s.milestones as PreLawMilestone[])
      );
    if (typeof s.prepBudgetCeiling === 'number')
      setPrepBudgetCeiling(s.prepBudgetCeiling);
    if (Array.isArray(s.outreachLogs))
      setOutreachLogs(s.outreachLogs as AdmissionsOutreachLog[]);
  };

  // 1a. Check URL for `#sync=gistId:token` or `?gist=gistId` magic link parameters & pull Cloud Gist
  useEffect(() => {
    if (IS_DEMO_MODE) {
      hydratedFromCloudRef.current = true;
      return;
    }
    let activeConfig = cloudConfig;
    const url = new URL(window.location.href);
    const hash = url.hash;

    if (hash.startsWith('#sync=')) {
      const raw = hash.slice('#sync='.length);
      const [gId, tok] = raw.split(':').map((part) => decodeURIComponent(part || ''));
      if (gId) {
        activeConfig = {
          gistId: gId,
          githubToken: tok || activeConfig.githubToken,
          autoSync: true,
        };
        setCloudConfig(activeConfig);
        localStorage.setItem(
          STORAGE_KEYS.CLOUD_SYNC,
          JSON.stringify(activeConfig)
        );
        // Strip secret hash from address bar immediately
        window.history.replaceState(
          null,
          '',
          `${url.pathname}${url.search}`
        );
      }
    } else if (url.searchParams.get('gist')) {
      const gId = url.searchParams.get('gist')!;
      if (gId && gId !== activeConfig.gistId) {
        activeConfig = { ...activeConfig, gistId: gId };
        setCloudConfig(activeConfig);
        localStorage.setItem(
          STORAGE_KEYS.CLOUD_SYNC,
          JSON.stringify(activeConfig)
        );
      }
    }

    if (!activeConfig.gistId) {
      hydratedFromCloudRef.current = true;
      return;
    }

    setCloudSyncStatus('syncing');
    pullCloudSyncGist(activeConfig.gistId, activeConfig.githubToken)
      .then((remote) => {
        if (remote) {
          applyRemoteStatePayload(remote);
        }
        hydratedFromCloudRef.current = true;
        setCloudSyncStatus('synced');
        setLastCloudSyncTime(new Date().toLocaleTimeString());
      })
      .catch(() => {
        hydratedFromCloudRef.current = true;
        setCloudSyncStatus('error');
      });
  }, []);

  // 1b. Hydrate from shared Vite LAN file endpoint (`/api/user-state` -> `data/user-state.json`)
  useEffect(() => {
    if (IS_DEMO_MODE) return;
    let cancelled = false;
    fetch('/api/user-state')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (cancelled) return;
        if (data?.exists && data.state && !cloudConfig.gistId) {
          applyRemoteStatePayload(data.state);
        }
        hydratedFromServerRef.current = true;
        setLanSyncStatus('synced');
      })
      .catch(() => {
        if (!cancelled) {
          setLanSyncStatus('local-only');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Sync state changes to storage (plus LAN `/api/user-state` and GitHub Gist when not in demo mode)
  useEffect(() => {
    const store = getStore();
    store.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    store.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoriteSchoolIds));
    store.setItem(STORAGE_KEYS.COMPARISON, JSON.stringify(comparisonSchoolIds));
    store.setItem(
      STORAGE_KEYS.CUSTOM_GRANTS,
      JSON.stringify(customGrantOverrides)
    );
    store.setItem(
      STORAGE_KEYS.APP_STATUSES,
      JSON.stringify(applicationStatuses)
    );
    store.setItem(STORAGE_KEYS.NOTES, JSON.stringify(customNotes));
    store.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
    store.setItem(STORAGE_KEYS.PREP_BUDGET, String(prepBudgetCeiling));
    store.setItem(STORAGE_KEYS.OUTREACH, JSON.stringify(outreachLogs));

    if (IS_DEMO_MODE) return;

    const payload = {
      profile,
      favoriteSchoolIds,
      comparisonSchoolIds,
      customGrantOverrides,
      applicationStatuses,
      customNotes,
      milestones,
      prepBudgetCeiling,
      outreachLogs,
    };

    if (hydratedFromServerRef.current) {
      fetch('/api/user-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => {
          if (res.ok) setLanSyncStatus('synced');
        })
        .catch(() => {
          setLanSyncStatus('local-only');
        });
    }

    if (
      hydratedFromCloudRef.current &&
      cloudConfig.autoSync &&
      cloudConfig.gistId.trim() &&
      cloudConfig.githubToken.trim()
    ) {
      const timer = setTimeout(() => {
        setCloudSyncStatus('syncing');
        pushCloudSyncGist(
          cloudConfig.gistId,
          cloudConfig.githubToken,
          payload
        )
          .then(() => {
            setCloudSyncStatus('synced');
            setLastCloudSyncTime(new Date().toLocaleTimeString());
          })
          .catch(() => {
            setCloudSyncStatus('error');
          });
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [
    profile,
    favoriteSchoolIds,
    comparisonSchoolIds,
    customGrantOverrides,
    applicationStatuses,
    customNotes,
    milestones,
    prepBudgetCeiling,
    outreachLogs,
    cloudConfig,
  ]);

  const filteredSchools = useMemo(() => {
    const matched = schools.filter((school) => {
      if (!matchesRegionTierTab(school, selectedRegionTab)) return false;
      if (
        filters.favoritesOnly &&
        !favoriteSchoolIds.includes(school.id)
      ) {
        return false;
      }
      if (
        filters.stateCode !== 'ALL' &&
        school.actualStateCode !== filters.stateCode
      ) {
        return false;
      }
      if (filters.admissionChance !== 'ALL') {
        const chance = classifyAdmissionChance(
          profile.lsatScore,
          profile.cumulativeGpa,
          school
        );
        if (chance !== filters.admissionChance) return false;
      }
      if (filters.careerTrack === 'PI_GOV_30') {
        if (school.outcomes.piPlusGovScore < 30) return false;
      } else if (filters.careerTrack === 'BL_FC_45') {
        if (school.outcomes.blPlusFcScore < 45) return false;
      } else if (filters.careerTrack === 'ELITE_LRAP') {
        if (school.financials.lrapQualityScore !== 'Elite') return false;
      }

      if (
        filters.withinFourHours &&
        school.estimatedDriveHoursFromHome > 4.0
      ) {
        return false;
      }
      if (
        filters.noConditionalScholarshipsOnly &&
        school.financials.hasConditionalScholarships
      ) {
        return false;
      }

      const finEst = estimateScholarshipAndCOA(
        profile.lsatScore,
        profile.cumulativeGpa,
        school,
        customGrantOverrides[school.id],
        profile.annualFamilyContribution
      );
      if (finEst.threeYearNetDebt > filters.maxThreeYearNetDebt) {
        return false;
      }

      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const matches =
          school.schoolName.toLowerCase().includes(q) ||
          school.city.toLowerCase().includes(q) ||
          school.actualStateCode.toLowerCase().includes(q) ||
          school.financials.namedScholarships.toLowerCase().includes(q) ||
          school.strengthsSummary.toLowerCase().includes(q) ||
          school.notableClinicsAndCenters.some((c) =>
            c.toLowerCase().includes(q)
          );
        if (!matches) return false;
      }

      return true;
    });

    const dir = filters.sortAsc ? 1 : -1;
    return [...matched].sort((a, b) => {
      if (filters.sortBy === 'favorites') {
        const aFav = favoriteSchoolIds.includes(a.id) ? 0 : 1;
        const bFav = favoriteSchoolIds.includes(b.id) ? 0 : 1;
        if (aFav !== bFav) return aFav - bFav;
        return a.usNewsRankApprox - b.usNewsRankApprox;
      }
      if (filters.sortBy === 'rank') {
        const diff = a.usNewsRankApprox - b.usNewsRankApprox;
        if (diff !== 0) return diff * dir;
        return a.schoolName.localeCompare(b.schoolName);
      }
      if (filters.sortBy === 'lsat50') {
        const diff = a.admissions.lsat50 - b.admissions.lsat50;
        if (diff !== 0) return diff * dir;
        return a.usNewsRankApprox - b.usNewsRankApprox;
      }
      if (filters.sortBy === 'netDebt3Yr') {
        const aFin = estimateScholarshipAndCOA(
          profile.lsatScore,
          profile.cumulativeGpa,
          a,
          customGrantOverrides[a.id],
          profile.annualFamilyContribution
        );
        const bFin = estimateScholarshipAndCOA(
          profile.lsatScore,
          profile.cumulativeGpa,
          b,
          customGrantOverrides[b.id],
          profile.annualFamilyContribution
        );
        const diff = aFin.threeYearNetDebt - bFin.threeYearNetDebt;
        if (diff !== 0) return diff * dir;
        return a.usNewsRankApprox - b.usNewsRankApprox;
      }
      if (filters.sortBy === 'piPlusGov') {
        const diff = a.outcomes.piPlusGovScore - b.outcomes.piPlusGovScore;
        if (diff !== 0) return diff * dir;
        return a.usNewsRankApprox - b.usNewsRankApprox;
      }
      if (filters.sortBy === 'blPlusFc') {
        const diff = a.outcomes.blPlusFcScore - b.outcomes.blPlusFcScore;
        if (diff !== 0) return diff * dir;
        return a.usNewsRankApprox - b.usNewsRankApprox;
      }
      if (filters.sortBy === 'driveTime') {
        const diff =
          a.estimatedDriveHoursFromHome - b.estimatedDriveHoursFromHome;
        if (diff !== 0) return diff * dir;
        return a.schoolName.localeCompare(b.schoolName);
      }
      if (filters.sortBy === 'schoolName') {
        return a.schoolName.localeCompare(b.schoolName) * dir;
      }
      return 0;
    });
  }, [
    schools,
    selectedRegionTab,
    filters,
    favoriteSchoolIds,
    profile.lsatScore,
    profile.cumulativeGpa,
    profile.annualFamilyContribution,
    customGrantOverrides,
  ]);

  const outreachCountsBySchool = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const log of outreachLogs) {
      counts[log.schoolId] = (counts[log.schoolId] || 0) + 1;
    }
    return counts;
  }, [outreachLogs]);

  const targetOrSafetyCount = useMemo(() => {
    return schools.filter((s) => {
      const ch = classifyAdmissionChance(
        profile.lsatScore,
        profile.cumulativeGpa,
        s
      );
      return ch === 'Safety' || ch === 'Target';
    }).length;
  }, [schools, profile.lsatScore, profile.cumulativeGpa]);

  const daysUntilAppsOpen = useMemo(() => {
    const today = new Date(`${getLocalIsoDate()}T00:00:00`);
    const cutoff = new Date('2028-09-01T00:00:00');
    return Math.max(
      0,
      Math.round((cutoff.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    );
  }, []);

  const handleSortColumn = (field: SortField) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: field,
      sortAsc:
        prev.sortBy === field
          ? !prev.sortAsc
          : field === 'piPlusGov' || field === 'blPlusFc'
          ? false
          : true,
    }));
  };

  const handleToggleFavorite = (schoolId: string) => {
    setFavoriteSchoolIds((prev) =>
      prev.includes(schoolId)
        ? prev.filter((id) => id !== schoolId)
        : [...prev, schoolId]
    );
  };

  const handleToggleComparison = (schoolId: string) => {
    setComparisonSchoolIds((prev) => {
      if (prev.includes(schoolId)) {
        return prev.filter((id) => id !== schoolId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), schoolId];
      }
      return [...prev, schoolId];
    });
  };

  const handleUpdateCustomGrant = (
    schoolId: string,
    amount: number | undefined
  ) => {
    setCustomGrantOverrides((prev) => {
      const next = { ...prev };
      if (typeof amount === 'number' && !Number.isNaN(amount)) {
        next[schoolId] = amount;
      } else {
        delete next[schoolId];
      }
      return next;
    });
  };

  const handleUpdateApplicationStatus = (
    schoolId: string,
    status: ApplicationStatus
  ) => {
    setApplicationStatuses((prev) => ({ ...prev, [schoolId]: status }));
  };

  const handleOpenDraftModal = (school: LawSchool, templateId?: string) => {
    setModalSchool(school);
    setModalTemplateId(templateId);
    setIsEmailModalOpen(true);
  };

  const handleExportBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      favoriteSchoolIds,
      comparisonSchoolIds,
      customGrantOverrides,
      applicationStatuses,
      customNotes,
      milestones,
      prepBudgetCeiling,
      outreachLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = IS_DEMO_MODE
      ? `demo-2029-law-school-backup-${getLocalIsoDate()}.json`
      : `kate-vickers-2029-law-school-backup-${getLocalIsoDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackupJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result || '{}'));
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.favoriteSchoolIds))
          setFavoriteSchoolIds(data.favoriteSchoolIds);
        if (Array.isArray(data.comparisonSchoolIds))
          setComparisonSchoolIds(data.comparisonSchoolIds);
        if (
          data.customGrantOverrides &&
          typeof data.customGrantOverrides === 'object'
        )
          setCustomGrantOverrides(data.customGrantOverrides);
        if (
          data.applicationStatuses &&
          typeof data.applicationStatuses === 'object'
        )
          setApplicationStatuses(data.applicationStatuses);
        if (data.customNotes && typeof data.customNotes === 'object')
          setCustomNotes(data.customNotes);
        if (Array.isArray(data.milestones))
          setMilestones(mergeMilestonesWithSeed(data.milestones));
        if (typeof data.prepBudgetCeiling === 'number')
          setPrepBudgetCeiling(data.prepBudgetCeiling);
        if (Array.isArray(data.outreachLogs)) setOutreachLogs(data.outreachLogs);
      } catch {
        alert('Could not parse backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    Object.values(STORAGE_KEYS).forEach((k) => getStore().removeItem(k));
    setProfile(DEFAULT_CANDIDATE_PROFILE);
    setFavoriteSchoolIds(INITIAL_FAVORITE_SCHOOL_IDS);
    setComparisonSchoolIds(INITIAL_COMPARISON_SCHOOL_IDS);
    setCustomGrantOverrides({});
    setApplicationStatuses({});
    setCustomNotes({});
    setMilestones(BASE_PRE_LAW_MILESTONES);
    setPrepBudgetCeiling(2500);
    setOutreachLogs(INITIAL_OUTREACH_LOGS);
    setFilters(DEFAULT_FILTERS);
    setSelectedRegionTab('ALL');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {IS_DEMO_MODE && (
        <div className="border-b border-emerald-500/30 bg-emerald-950 text-emerald-100">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300 border border-emerald-400/30">
                Interactive Demo
              </span>
              <span>
                Exploring sample applicant profile (<strong>Jordan Taylor</strong>) across all{' '}
                {schools.length} ABA 509 law schools. Changes stay in this browser tab.
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Top Hero Banner */}
      <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-[#172554] to-[#1E3A8A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <Scale className="h-6 w-6 text-blue-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-200 border border-blue-400/30">
                    <Sparkles className="h-3 w-3" />
                    {profile.candidateName} &bull; {profile.undergradSchool} (
                    {profile.undergradMajor} &rsquo;{String(profile.gradYear).slice(-2)})
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200 border border-emerald-400/30">
                    <MapPin className="h-3 w-3" />
                    PA &bull; NJ &bull; DE &bull; MD &bull; DC &bull; NY + National T14
                  </span>
                </div>
                <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Class of 2029 Law School Choice &amp; ABA 509 Dashboard
                </h1>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Live ABA Standard 509 admissions predictor, 3-year merit
                  scholarship &amp; Public Interest LRAP/PSLF modeler, and
                  career outcome comparisons across {schools.length} law schools.
                </p>
              </div>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm border border-white/10">
                <div className="text-[11px] font-medium text-blue-200">
                  Target / Safety Schools
                </div>
                <div className="mt-0.5 text-xl font-extrabold text-emerald-300">
                  {targetOrSafetyCount}{' '}
                  <span className="text-xs font-normal text-slate-300">
                    / {schools.length}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  At {profile.lsatScore} LSAT &bull;{' '}
                  {profile.cumulativeGpa.toFixed(2)} GPA
                </div>
              </div>
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm border border-white/10">
                <div className="text-[11px] font-medium text-amber-200 flex items-center gap-1">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  Starred Favorites
                </div>
                <div className="mt-0.5 text-xl font-extrabold text-amber-300">
                  {favoriteSchoolIds.length}
                </div>
                <div className="text-[10px] text-slate-300">
                  Shortlisted Law Schools
                </div>
              </div>
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm border border-white/10">
                <div className="text-[11px] font-medium text-blue-200">
                  Target LSAT Window
                </div>
                <div className="mt-0.5 text-base font-extrabold text-white sm:text-lg">
                  Spring 2028
                </div>
                <div className="text-[10px] text-slate-300">
                  Junior Spring / Summer
                </div>
              </div>
              <div className="rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm border border-white/10">
                <div className="text-[11px] font-medium text-amber-200">
                  Fall 2029 Apps Open
                </div>
                <div className="mt-0.5 text-base font-extrabold text-amber-300 sm:text-lg">
                  Sep 1, 2028
                </div>
                <div className="text-[10px] text-slate-300">
                  {daysUntilAppsOpen > 0
                    ? `${daysUntilAppsOpen} days away`
                    : 'Cycle Open!'}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Real-Time LSAT & GPA Simulator Bar */}
          <div className="mt-5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-center">
              <div className="md:col-span-4 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-blue-300 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Live ABA 509 Admissions &amp; Merit Aid Simulator
                  </div>
                  <div className="text-[11px] text-blue-200">
                    {IS_DEMO_MODE
                      ? 'Slide target LSAT or Cumulative GPA to recalculate all 60 schools'
                      : "Slide Kate's target LSAT or Moravian GPA to recalculate all 60 schools"}
                  </div>
                </div>
              </div>

              {/* LSAT Slider */}
              <div className="md:col-span-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-200">
                    Target / Practice LSAT Score:
                  </span>
                  <span className="rounded bg-amber-400 px-2 py-0.5 text-xs font-extrabold text-slate-950">
                    {profile.lsatScore} LSAT
                  </span>
                </div>
                <input
                  type="range"
                  min={148}
                  max={180}
                  step={1}
                  value={profile.lsatScore}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      lsatScore: Number(e.target.value),
                    })
                  }
                  className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/25 accent-amber-400"
                />
              </div>

              {/* GPA Slider */}
              <div className="md:col-span-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-200">
                    {IS_DEMO_MODE
                      ? 'Cumulative LSAC GPA:'
                      : 'Moravian Cumulative LSAC GPA:'}
                  </span>
                  <span className="rounded bg-emerald-400 px-2 py-0.5 text-xs font-extrabold text-slate-950">
                    {profile.cumulativeGpa.toFixed(2)} GPA
                  </span>
                </div>
                <input
                  type="range"
                  min={3.0}
                  max={4.0}
                  step={0.01}
                  value={profile.cumulativeGpa}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      cumulativeGpa: Number(e.target.value),
                    })
                  }
                  className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/25 accent-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* Primary Navigation Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('schools')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  activeTab === 'schools'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <Scale className="h-4 w-4" />
                Law Schools &amp; ABA 509 Matrix ({schools.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('scholarships')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  activeTab === 'scholarships'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <DollarSign className="h-4 w-4" />
                3-Yr Scholarship, Debt &amp; LRAP Modeler
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('outcomes')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  activeTab === 'outcomes'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <Award className="h-4 w-4" />
                Head-to-Head Outcomes &amp; Bar ({comparisonSchoolIds.length}/4)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('roadmap')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                  activeTab === 'roadmap'
                    ? 'bg-white text-[#1E3A8A] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                2026–2029 Pre-Law Roadmap ({milestones.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200">
              {!IS_DEMO_MODE && (
                <button
                  type="button"
                  onClick={() => setIsCloudModalOpen(true)}
                  title="Configure or view Moravian <-> Home Cloud Sync status"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors ${
                    cloudConfig.gistId && cloudSyncStatus === 'synced'
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30'
                      : cloudConfig.gistId && cloudSyncStatus === 'syncing'
                      ? 'bg-blue-500/20 text-blue-200 border-blue-400/40'
                      : cloudConfig.gistId && cloudSyncStatus === 'error'
                      ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                      : 'bg-amber-500/20 text-amber-200 border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <Cloud className="h-3.5 w-3.5" />
                  <span>
                    {cloudConfig.gistId
                      ? cloudSyncStatus === 'syncing'
                        ? 'Cloud Syncing...'
                        : cloudSyncStatus === 'error'
                        ? 'Cloud Sync Error (Click)'
                        : 'Cloud Sync Active'
                      : 'Setup Moravian Cloud Sync'}
                  </span>
                </button>
              )}
              {lanSyncStatus === 'synced' ? (
                <span
                  title="Shared across all devices on your local network via data/user-state.json"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 border border-emerald-400/30"
                >
                  <Server className="h-3.5 w-3.5 text-emerald-300" />
                  <span>LAN Sync Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 mr-1">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>{IS_DEMO_MODE ? 'Demo Sandbox' : 'Local Saved'}</span>
                </span>
              )}
              <button
                type="button"
                onClick={handleExportBackupJson}
                title={
                  IS_DEMO_MODE
                    ? 'Export Demo Favorites, Notes, Grants & Roadmap Backup JSON'
                    : "Export Kate's Favorites, Notes, Grants & Roadmap Backup JSON"
                }
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5" />
                Backup Data
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Restore Favorites, Notes, Grants & Roadmap from Backup JSON"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Upload className="h-3.5 w-3.5" />
                Restore
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportBackupJson}
                className="hidden"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'schools' && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <RegionTierTabs
                schools={schools}
                selectedTab={selectedRegionTab}
                onSelectTab={setSelectedRegionTab}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('outcomes')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1E3A8A]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] shadow-sm hover:bg-blue-50"
                >
                  <Award className="h-4 w-4" />
                  Compare {comparisonSchoolIds.length} Selected Schools
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleOpenDraftModal(filteredSchools[0] || schools[0])
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-900"
                >
                  <Mail className="h-4 w-4" />
                  Fee Waiver &amp; Visit Email Templates
                </button>
              </div>
            </div>

            <FilterBar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              resultCount={filteredSchools.length}
              totalCount={schools.length}
              favoritesCount={favoriteSchoolIds.length}
            />

            <SchoolTable
              schools={filteredSchools}
              candidateLsat={profile.lsatScore}
              candidateGpa={profile.cumulativeGpa}
              annualFamilyContribution={profile.annualFamilyContribution}
              favoriteSchoolIds={favoriteSchoolIds}
              comparisonSchoolIds={comparisonSchoolIds}
              customGrantOverrides={customGrantOverrides}
              applicationStatuses={applicationStatuses}
              outreachCountsBySchool={outreachCountsBySchool}
              customNotesBySchool={customNotes}
              sortBy={filters.sortBy}
              sortAsc={filters.sortAsc}
              onSortColumn={handleSortColumn}
              onToggleFavorite={handleToggleFavorite}
              onToggleComparison={handleToggleComparison}
              onSelectSchool={(school) => setDrawerSchool(school)}
              onDraftOutreach={(school) => handleOpenDraftModal(school)}
            />
          </div>
        )}

        {activeTab === 'scholarships' && (
          <ScholarshipModelerTab
            schools={schools}
            profile={profile}
            favoriteSchoolIds={favoriteSchoolIds}
            customGrantOverrides={customGrantOverrides}
            onUpdateProfile={setProfile}
            onUpdateCustomGrant={handleUpdateCustomGrant}
            onResetAllCustomGrants={() => setCustomGrantOverrides({})}
            onSelectSchool={(school) => setDrawerSchool(school)}
            onDraftNegotiationEmail={(school) =>
              handleOpenDraftModal(school, 'scholarshipNegotiation')
            }
          />
        )}

        {activeTab === 'outcomes' && (
          <OutcomesComparisonTab
            schools={schools}
            comparisonSchoolIds={comparisonSchoolIds}
            profile={profile}
            customGrantOverrides={customGrantOverrides}
            onToggleComparison={handleToggleComparison}
            onSetComparisonSchools={setComparisonSchoolIds}
            onSelectSchool={(school) => setDrawerSchool(school)}
            onDraftOutreach={(school, tplId) =>
              handleOpenDraftModal(school, tplId)
            }
          />
        )}

        {activeTab === 'roadmap' && (
          <PreLawRoadmapTab
            milestones={milestones}
            outreachLogs={outreachLogs}
            prepBudgetCeiling={prepBudgetCeiling}
            onUpdatePrepBudgetCeiling={setPrepBudgetCeiling}
            onUpdateMilestoneStatus={(id, status: MilestoneStatus) =>
              setMilestones((prev) =>
                prev.map((m) => (m.id === id ? { ...m, status } : m))
              )
            }
            onAddMilestone={(newMs) =>
              setMilestones((prev) => [newMs, ...prev])
            }
            onDeleteMilestone={(id) =>
              setMilestones((prev) => prev.filter((m) => m.id !== id))
            }
            onUpdateOutreachStatus={(id, status: OutreachStatus) =>
              setOutreachLogs((prev) =>
                prev.map((l) => (l.id === id ? { ...l, status } : l))
              )
            }
            onDeleteOutreachLog={(id) =>
              setOutreachLogs((prev) => prev.filter((l) => l.id !== id))
            }
            onOpenNewEmailModal={() =>
              handleOpenDraftModal(filteredSchools[0] || schools[0])
            }
          />
        )}
      </main>

      {/* Slide-Over School Detail Drawer */}
      <SchoolDetailDrawer
        school={drawerSchool}
        candidateLsat={profile.lsatScore}
        candidateGpa={profile.cumulativeGpa}
        annualFamilyContribution={profile.annualFamilyContribution}
        isFavorite={
          drawerSchool ? favoriteSchoolIds.includes(drawerSchool.id) : false
        }
        customAnnualGrant={
          drawerSchool ? customGrantOverrides[drawerSchool.id] : undefined
        }
        applicationStatus={
          drawerSchool
            ? applicationStatuses[drawerSchool.id] || 'Researching'
            : 'Researching'
        }
        outreachLogs={outreachLogs}
        savedNote={drawerSchool ? customNotes[drawerSchool.id] || '' : ''}
        onToggleFavorite={handleToggleFavorite}
        onUpdateApplicationStatus={handleUpdateApplicationStatus}
        onUpdateCustomGrant={handleUpdateCustomGrant}
        onSaveNote={(schoolId, note) =>
          setCustomNotes((prev) => ({ ...prev, [schoolId]: note }))
        }
        onClose={() => setDrawerSchool(null)}
        onDraftOutreach={(school, tplId) => {
          setDrawerSchool(null);
          handleOpenDraftModal(school, tplId);
        }}
      />

      {/* Email Template & Profile Builder Modal */}
      <EmailTemplateModal
        isOpen={isEmailModalOpen}
        initialSchool={modalSchool}
        initialTemplateId={modalTemplateId}
        schools={schools}
        profile={profile}
        onUpdateProfile={setProfile}
        onClose={() => setIsEmailModalOpen(false)}
        onLogOutreach={(log) => setOutreachLogs((prev) => [log, ...prev])}
      />

      {/* Moravian <-> Home Cloud Sync Modal */}
      <CloudSyncModal
        isOpen={isCloudModalOpen}
        config={cloudConfig}
        currentStatePayload={{
          profile,
          favoriteSchoolIds,
          comparisonSchoolIds,
          customGrantOverrides,
          applicationStatuses,
          customNotes,
          milestones,
          prepBudgetCeiling,
          outreachLogs,
        }}
        lastSyncedAt={lastCloudSyncTime}
        onSaveConfig={(nextCfg) => {
          setCloudConfig(nextCfg);
          localStorage.setItem(
            STORAGE_KEYS.CLOUD_SYNC,
            JSON.stringify(nextCfg)
          );
        }}
        onHydrateState={applyRemoteStatePayload}
        onMarkSynced={() => {
          setCloudSyncStatus('synced');
          setLastCloudSyncTime(new Date().toLocaleTimeString());
        }}
        onClose={() => setIsCloudModalOpen(false)}
      />
    </div>
  );
};

export default App;
