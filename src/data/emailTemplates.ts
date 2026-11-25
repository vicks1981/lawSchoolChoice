import { CandidateProfile, OutreachCategory } from '../types/applicant';
import { LawSchool } from '../types/lawSchool';

export interface EmailTemplateDefinition {
  id: string;
  label: string;
  category: OutreachCategory;
  description: string;
  buildSubject: (school: LawSchool, profile: CandidateProfile) => string;
  buildBody: (
    school: LawSchool,
    profile: CandidateProfile,
    competingOfferSummary?: string
  ) => string;
}

export const PRE_LAW_EMAIL_TEMPLATES: EmailTemplateDefinition[] = [
  {
    id: 'feeWaiver',
    label: 'Application Fee Waiver Request',
    category: 'Fee Waiver Request',
    description:
      'Request a merit-based application fee waiver prior to submitting via LSAC CAS (saves $60–$85 per school).',
    buildSubject: (school, profile) =>
      `Fall ${profile.targetEntryTerm} J.D. Application Fee Waiver Inquiry — ${profile.candidateName} (LSAC #${profile.lsacAccountNumber})`,
    buildBody: (school, profile) =>
      `Dear ${school.schoolName} Office of Admissions,

I hope this message finds you well. My name is ${profile.candidateName}, and I am a Political Science major at ${profile.undergradSchool} graduating in May ${profile.gradYear}. I am preparing to apply for admission to ${school.schoolName}'s Fall ${profile.targetEntryTerm} J.D. class.

${school.schoolName} is one of my top law school choices because of its strong commitment to experiential legal education, particularly ${school.notableClinicsAndCenters[0] || 'your clinical and public service programs'}.

As I finalize my application budget across my target schools, I am writing to respectfully inquire whether your office grants merit-based application fee waivers. For your reference, my current credentials are:
• LSAC Account Number: ${profile.lsacAccountNumber}
• Undergraduate Institution: ${profile.undergradSchool} (${profile.undergradMajor}, Class of ${profile.gradYear})
• Cumulative LSAC GPA: ${profile.cumulativeGpa.toFixed(2)} (${school.schoolName} 50th percentile: ${school.admissions.gpa50.toFixed(2)})
• LSAT Score: ${profile.lsatScore} (${school.schoolName} 50th percentile: ${school.admissions.lsat50})

Thank you very much for your time, consideration, and guidance. I look forward to submitting my application to ${school.schoolName} this cycle.

Warm regards,

${profile.candidateName}
${profile.undergradSchool}, Class of ${profile.gradYear}
B.A. Candidate in ${profile.undergradMajor}
LSAC #: ${profile.lsacAccountNumber}
${profile.candidateEmail} | ${profile.candidatePhone}`,
  },
  {
    id: 'campusVisit',
    label: 'Campus Tour & 1L Class Observation',
    category: 'Campus Visit & 1L Class Observation',
    description:
      'Schedule a campus tour, 1L class observation, and brief chat with a current student ambassador or admissions officer.',
    buildSubject: (school, profile) =>
      `Prospective Fall ${profile.targetEntryTerm} Applicant Campus Visit & 1L Class Observation — ${profile.candidateName}`,
    buildBody: (school, profile) =>
      `Dear ${school.schoolName} Admissions Team,

My name is ${profile.candidateName}, and I am an undergraduate ${profile.undergradMajor} major at ${profile.undergradSchool} (Class of ${profile.gradYear}) preparing to apply for Fall ${profile.targetEntryTerm} J.D. admission.

I will be visiting ${school.city} soon and would love the opportunity to tour ${school.schoolName}, observe a first-year (1L) doctrinal class, and—if possible—speak briefly with a student ambassador involved in ${school.notableClinicsAndCenters[0] || 'public interest or clinical programs'}.

Could you please let me know the best way to register for an upcoming tour and class observation, or if certain days of the week are best for visiting prospective students?

Thank you so much for your help, and I look forward to visiting ${school.schoolName}!

Sincerely,

${profile.candidateName}
${profile.undergradSchool}, Class of ${profile.gradYear}
B.A. Candidate in ${profile.undergradMajor}
LSAC #: ${profile.lsacAccountNumber}
${profile.candidateEmail} | ${profile.candidatePhone}`,
  },
  {
    id: 'publicInterest',
    label: 'Public Interest Scholars & LRAP Inquiry',
    category: 'Public Interest / Clinic Inquiry',
    description:
      'Inquire about named Public Interest scholarships (e.g., Toll, Root-Tilden, Blume, PIPS, Rubin), clinical eligibility, and LRAP terms.',
    buildSubject: (school, profile) =>
      `Prospective Applicant Inquiry: Public Interest Fellowships & Clinics at ${school.schoolName} — ${profile.candidateName}`,
    buildBody: (school, profile) =>
      `Dear ${school.schoolName} Office of Admissions,

My name is ${profile.candidateName}, and I am a ${profile.undergradMajor} student at ${profile.undergradSchool} graduating in May ${profile.gradYear}. As I prepare my application for Fall ${profile.targetEntryTerm} admission, I am particularly drawn to ${school.schoolName}'s public service and government pathways, including ${school.financials.namedScholarships} and ${school.notableClinicsAndCenters.slice(0, 2).join(' and ')}.

I would love to learn more about:
1. Whether applicants applying for ${school.financials.namedScholarships.split(',')[0]} should submit supplemental essays simultaneously with the primary J.D. application or through a separate portal.
2. Opportunities for 2L/3L students to combine in-house clinic representation in ${school.notableClinicsAndCenters[0] || 'your clinical program'} with judicial or government externships.

Thank you very much for any information or connection with a current Public Interest Scholar you might be able to share.

Best regards,

${profile.candidateName}
${profile.undergradSchool}, Class of ${profile.gradYear}
B.A. Candidate in ${profile.undergradMajor}
LSAC #: ${profile.lsacAccountNumber}
${profile.candidateEmail} | ${profile.candidatePhone}`,
  },
  {
    id: 'scholarshipNegotiation',
    label: 'Scholarship Reconsideration (Spring 2029 Negotiation)',
    category: 'Scholarship Reconsideration (Negotiation)',
    description:
      'Politely leverage competing peer scholarship offers in Spring 2029 to increase merit grants or remove conditional GPA clauses.',
    buildSubject: (school, profile) =>
      `Scholarship Reconsideration Request — ${profile.candidateName} (LSAC #${profile.lsacAccountNumber})`,
    buildBody: (school, profile, competingOfferSummary) =>
      `Dear ${school.schoolName} Admissions & Financial Aid Committee,

Thank you again for offering me admission to ${school.schoolName}'s Class of 2032 and for the generous initial merit scholarship offer. After visiting and speaking with current students, I am convinced that ${school.schoolName}'s academic community, ${school.notableClinicsAndCenters[0] || 'clinical offerings'}, and placement in ${school.outcomes.topBarJurisdictions.join('/')} make it an exceptional fit for my legal career goals.

As I approach the April seat deposit deadline, I am carefully weighing the long-term financial commitment of my 3-year J.D. education—especially given my strong interest in public service, government, and judicial clerkships. I have been fortunate to receive competing merit scholarship offers from peer institutions (${competingOfferSummary || 'including a $42,000/year unconditional merit scholarship from a peer regional program'}), which significantly reduce my projected 3-year net cost of attendance.

Because ${school.schoolName} remains a top choice for me, I am writing to respectfully ask whether the Committee might consider increasing my annual merit scholarship award${school.financials.hasConditionalScholarships ? ' (and confirming that the award is renewable in good academic standing without a curved GPA condition)' : ''}. Any additional institutional support would make it much easier for me to commit to ${school.schoolName} with confidence.

I have attached copies of my competing scholarship award letters for your review. Thank you sincerely for your time, generosity, and continued consideration.

Respectfully,

${profile.candidateName}
Admitted Student, Fall ${profile.targetEntryTerm}
${profile.undergradSchool}, Class of ${profile.gradYear}
LSAC #: ${profile.lsacAccountNumber}
${profile.candidateEmail} | ${profile.candidatePhone}`,
  },
  {
    id: 'loci',
    label: 'Letter of Continued Interest (Waitlist / Hold Update)',
    category: 'Letter of Continued Interest (LOCI)',
    description:
      'Reaffirm enthusiastic interest in a reach/target school while sharing new Moravian semester grades or honors thesis updates.',
    buildSubject: (school, profile) =>
      `Letter of Continued Interest & Academic Update — ${profile.candidateName} (LSAC #${profile.lsacAccountNumber})`,
    buildBody: (school, profile) =>
      `Dear ${school.schoolName} Admissions Committee,

I am writing to reaffirm my enthusiastic interest in attending ${school.schoolName} as a member of the Fall ${profile.targetEntryTerm} entering class and to share a brief update from my senior year at ${profile.undergradSchool}.

Since submitting my application, I have completed my most recent semester in the Political Science department, maintaining a ${profile.cumulativeGpa.toFixed(2)} cumulative GPA while advancing my senior research. My updated official transcript has been transmitted to LSAC CAS.

${school.schoolName} remains at the very top of my list because of its strength in ${school.notableClinicsAndCenters.slice(0, 2).join(' and ')} and its outstanding record of placing graduates across ${school.outcomes.topBarJurisdictions.join(', ')}. If offered admission, I am excited to bring my work ethic and public policy background to the ${school.schoolName} community.

Thank you very much for your continued review of my application.

Sincerely,

${profile.candidateName}
${profile.undergradSchool}, Class of ${profile.gradYear}
B.A. Candidate in ${profile.undergradMajor}
LSAC #: ${profile.lsacAccountNumber}
${profile.candidateEmail} | ${profile.candidatePhone}`,
  },
];
