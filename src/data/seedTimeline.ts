import { PreLawMilestone } from '../types/applicant';

export const SEED_PRE_LAW_MILESTONES: PreLawMilestone[] = [
  // ==================== PHASE 1: SOPHOMORE YEAR (2026–2027) ====================
  {
    id: 'ms-soph-1',
    phase: 'Sophomore Year (2026–2027)',
    category: 'Academics & LORs',
    title: 'Prioritize Moravian Cumulative GPA (LSAC CAS GPA Weighting)',
    targetDate: '2026-12-15',
    status: 'In Progress',
    cost: 0,
    notes:
      'Every undergraduate grade before her first bachelor’s degree counts in the LSAC Credential Assembly Service (CAS) GPA calculation. Protecting a 3.75–3.90+ GPA in Political Science courses unlocks 75th-percentile merit scholarships.',
  },
  {
    id: 'ms-soph-2',
    phase: 'Sophomore Year (2026–2027)',
    category: 'Academics & LORs',
    title: 'Cultivate 2 Political Science Faculty Mentors for Letters of Recommendation',
    targetDate: '2027-04-15',
    status: 'Planned',
    cost: 0,
    notes:
      'Take upper-level Political Science / Constitutional Law seminars at Moravian, attend office hours, and save graded research papers so professors can write detailed academic LORs in Spring 2028.',
  },
  {
    id: 'ms-soph-3',
    phase: 'Sophomore Year (2026–2027)',
    category: 'Tours & Law Forums',
    title: 'Create Free LSAC.org Account & Explore LawHub Practice Interface',
    targetDate: '2027-05-15',
    status: 'Planned',
    cost: 0,
    externalUrl: 'https://www.lsac.org',
    notes:
      'Opt into the LSAC Candidate Referral Service (CRS) early so law schools automatically email application fee waivers once her first official LSAT score posts.',
  },
  {
    id: 'ms-soph-4',
    phase: 'Sophomore Year (2026–2027)',
    category: 'Academics & LORs',
    title: 'Summer 2027 Public Interest, Judicial, or Capitol Hill Internship',
    targetDate: '2027-06-01',
    status: 'Planned',
    cost: 0,
    notes:
      'Target a summer internship with a local Legal Aid organization, District Attorney/Public Defender office, federal/state legislator, or Lehigh Valley/Philadelphia court to test career interests and anchor her Personal Statement.',
  },

  // ==================== PHASE 2: JUNIOR YEAR (2027–2028) ====================
  {
    id: 'ms-jr-1',
    phase: 'Junior Year (2027–2028)',
    category: 'LSAT Prep & Testing',
    title: 'Take Timed Cold Diagnostic LSAT on LSAC LawHub (No Logic Games)',
    targetDate: '2027-09-15',
    status: 'Planned',
    cost: 120,
    externalUrl: 'https://app.lawhub.org',
    notes:
      'The modern LSAT consists strictly of two scored Logical Reasoning (LR) sections, one scored Reading Comprehension (RC) section, and one unscored experimental section (Analytical Reasoning / Logic Games were permanently removed).',
  },
  {
    id: 'ms-jr-2',
    phase: 'Junior Year (2027–2028)',
    category: 'Tours & Law Forums',
    title: 'Attend Fall Philadelphia / NYC LSAC Law School Forum & Regional Tours',
    targetDate: '2027-11-10',
    status: 'Planned',
    cost: 0,
    externalUrl: 'https://www.lsac.org/lawschoolforums',
    notes:
      'Tour nearby Philadelphia & DC campuses (Penn Carey, Villanova, Temple, Drexel, Rutgers Camden, Georgetown, GW, American, Maryland) during Junior Fall/Spring break.',
  },
  {
    id: 'ms-jr-3',
    phase: 'Junior Year (2027–2028)',
    category: 'LSAT Prep & Testing',
    title: 'Dedicated 4–5 Month LSAT Prep Window (7Sage / LSAT Demon / PowerScore)',
    targetDate: '2028-01-10',
    status: 'Planned',
    cost: 350,
    notes:
      'Aim for 15–20 timed practice tests (PTs) on LawHub Advantage before registering for an official test date; do not sit for an official test until PT average is within 1–2 points of target.',
  },
  {
    id: 'ms-jr-4',
    phase: 'Junior Year (2027–2028)',
    category: 'LSAT Prep & Testing',
    title: 'Sit for First Official LSAT + Complete Argumentative Writing Sample',
    targetDate: '2028-04-15',
    status: 'Planned',
    cost: 238,
    externalUrl: 'https://www.lsac.org/lsat',
    notes:
      'Taking the first official LSAT in April or June 2028 leaves August/September 2028 open for a stress-free retake if needed while still applying at the start of the cycle.',
  },
  {
    id: 'ms-jr-5',
    phase: 'Junior Year (2027–2028)',
    category: 'Academics & LORs',
    title: 'Formally Request 2 Academic Letters of Recommendation + 1 Supervisor LOR',
    targetDate: '2028-05-01',
    status: 'Planned',
    cost: 0,
    notes:
      'Provide recommenders with her Moravian transcript, resume, graded writing samples, and a bulleted summary of her public interest / legal policy goals with a July 31, 2028 upload deadline.',
  },

  // ==================== PHASE 3: RISING SENIOR SUMMER (SUMMER 2028) ====================
  {
    id: 'ms-sum-1',
    phase: 'Rising Senior Summer (Summer 2028)',
    category: 'Essays & LSAC CAS',
    title: 'Register for LSAC Credential Assembly Service (CAS) & Send Transcripts',
    targetDate: '2028-06-15',
    status: 'Planned',
    cost: 207,
    externalUrl: 'https://www.lsac.org/applying-law-school/jd-application-process/credential-assembly-service-cas',
    notes:
      'Request official transcripts from Moravian University (and any dual-enrollment college credits from high school) after Junior Spring grades post.',
  },
  {
    id: 'ms-sum-2',
    phase: 'Rising Senior Summer (Summer 2028)',
    category: 'Essays & LSAC CAS',
    title: 'Draft & Polish 2-Page Law School Personal Statement + Legal Resume',
    targetDate: '2028-07-20',
    status: 'Planned',
    cost: 0,
    notes:
      'Connect her Moravian Political Science research and internship experiences into a cohesive 2-page narrative on why a J.D. is the next step.',
  },
  {
    id: 'ms-sum-3',
    phase: 'Rising Senior Summer (Summer 2028)',
    category: 'Essays & LSAC CAS',
    title: 'Draft Public Interest / Named Scholarship Essays (Toll, Root-Tilden, Blume, PIPS)',
    targetDate: '2028-08-15',
    status: 'Planned',
    cost: 0,
    notes:
      'Full-tuition public interest programs (Penn Toll Scholars, NYU Root-Tilden-Kern, Georgetown Blume, American PIPS, Temple Rubin, BU Public Interest) require dedicated supplemental essays.',
  },
  {
    id: 'ms-sum-4',
    phase: 'Rising Senior Summer (Summer 2028)',
    category: 'LSAT Prep & Testing',
    title: 'Optional August 2028 LSAT Retake (Even 2–3 Extra Points = $30k–$90k More Aid)',
    targetDate: '2028-08-12',
    status: 'Planned',
    cost: 238,
    notes:
      'Law schools evaluate based on the highest LSAT score on file. Moving from a school’s 50th percentile to its 75th percentile frequently converts a half-tuition grant into a full-tuition award.',
  },

  // ==================== PHASE 4: SENIOR APPLICATION CYCLE (2028–2029) ====================
  {
    id: 'ms-sr-1',
    phase: 'Senior Application Cycle (2028–2029)',
    category: 'Applications & Aid',
    title: 'Request Merit Application Fee Waivers Before Submitting Applications',
    targetDate: '2028-09-10',
    status: 'Planned',
    cost: 0,
    notes:
      'Use the dashboard Fee Waiver Email Template to request waivers from target schools before paying $65–$85 application fees (LSAC still charges $45 per school CAS Report fee).',
  },
  {
    id: 'ms-sr-2',
    phase: 'Senior Application Cycle (2028–2029)',
    category: 'Applications & Aid',
    title: 'Submit Balanced Portfolio of 10–14 Applications (Early Rolling Advantage)',
    targetDate: '2028-10-25',
    status: 'Planned',
    cost: 540,
    notes:
      'Law school admissions and merit scholarship budgets operate on a rolling basis. Submitting between September 15 and November 1, 2028 maximizes both admission odds and merit scholarship offers (12 CAS Reports × $45 = $540).',
  },
  {
    id: 'ms-sr-3',
    phase: 'Senior Application Cycle (2028–2029)',
    category: 'Applications & Aid',
    title: 'File FAFSA & Institutional Financial Aid / Public Interest Scholarship Forms',
    targetDate: '2029-01-15',
    status: 'Planned',
    cost: 0,
    notes:
      'Submit FAFSA for 2029–2030 and complete any separate fellowship interviews for named Public Interest programs in January–February 2029.',
  },
  {
    id: 'ms-sr-4',
    phase: 'Senior Application Cycle (2028–2029)',
    category: 'Applications & Aid',
    title: 'Attend Admitted Students Weekends & Execute Scholarship Reconsideration',
    targetDate: '2029-03-15',
    status: 'Planned',
    cost: 250,
    notes:
      'Use competing peer scholarship offers (e.g., Villanova vs. Temple vs. Penn State Dickinson, or GW vs. Fordham vs. BU) to politely request merit scholarship increases and removal of any conditional GPA clauses prior to the April 15, 2029 first seat deposit.',
  },
  {
    id: 'ms-sr-5',
    phase: 'Senior Application Cycle (2028–2029)',
    category: 'Applications & Aid',
    title: 'Submit First 1L Seat Deposit & Graduate from Moravian University!',
    targetDate: '2029-04-15',
    status: 'Planned',
    cost: 500,
    notes:
      'Lock in her Class of 2032 J.D. seat and celebrate graduating from Moravian University in May 2029!',
  },
];
