export interface CandidateProfile {
  candidateName: string;
  undergradSchool: string;
  undergradMajor: string;
  gradYear: number;
  targetEntryTerm: string;
  lsatScore: number;
  diagnosticLsatScore: number;
  cumulativeGpa: number;
  lsacAccountNumber: string;
  candidateEmail: string;
  candidatePhone: string;
  homeBaseCity: string;
  careerInterestPrimary: string;
  annualFamilyContribution: number;
}

export type RoadmapPhase =
  | 'Sophomore Year (2026–2027)'
  | 'Junior Year (2027–2028)'
  | 'Rising Senior Summer (Summer 2028)'
  | 'Senior Application Cycle (2028–2029)';

export type MilestoneCategory =
  | 'Academics & LORs'
  | 'LSAT Prep & Testing'
  | 'Essays & LSAC CAS'
  | 'Tours & Law Forums'
  | 'Applications & Aid';

export type MilestoneStatus =
  | 'Planned'
  | 'In Progress'
  | 'Completed'
  | 'Skipped';

export interface PreLawMilestone {
  id: string;
  phase: RoadmapPhase;
  category: MilestoneCategory;
  title: string;
  targetDate: string;
  status: MilestoneStatus;
  cost: number;
  externalUrl?: string;
  notes?: string;
}

export type ApplicationStatus =
  | 'Researching'
  | 'Preparing Essays'
  | 'Submitted'
  | 'Under Review'
  | 'Interview Invited'
  | 'Accepted'
  | 'Waitlisted'
  | 'Scholarship Negotiated'
  | 'Seat Deposit Paid'
  | 'Withdrawn';

export type OutreachCategory =
  | 'Fee Waiver Request'
  | 'Campus Visit & 1L Class Observation'
  | 'Public Interest / Clinic Inquiry'
  | 'Scholarship Reconsideration (Negotiation)'
  | 'Letter of Continued Interest (LOCI)';

export type OutreachStatus =
  | 'Drafted'
  | 'Sent'
  | 'Admissions Replied'
  | 'Fee Waiver Granted'
  | 'Scholarship Increased'
  | 'Archived';

export interface AdmissionsOutreachLog {
  id: string;
  schoolId: string;
  schoolName: string;
  recipientName: string;
  recipientEmail: string;
  dateSent: string;
  category: OutreachCategory;
  status: OutreachStatus;
  subjectLine: string;
  bodyText: string;
  notes?: string;
}
