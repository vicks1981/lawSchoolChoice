export type SchoolTier =
  | 'T14'
  | 'Tier 1 (Top 35)'
  | 'Tier 2 (Top 75)'
  | 'Regional';

export type RegionState = 'PA' | 'NJ' | 'DE' | 'MD' | 'DC' | 'NY' | 'National';

export type AdmissionChance =
  | 'Safety'
  | 'Target'
  | 'Splitter'
  | 'Reverse Splitter'
  | 'Reach'
  | 'High Reach';

export type LrapQuality = 'Elite' | 'Strong' | 'Standard' | 'Limited';

export interface Aba509Admissions {
  lsat25: number;
  lsat50: number;
  lsat75: number;
  gpa25: number;
  gpa50: number;
  gpa75: number;
  acceptanceRate: number;
  classSize1L: number;
  applicationDeadlineRegular: string;
  applicationFee: number;
}

export interface FinancialAndScholarshipProfile {
  tuitionInState: number;
  tuitionOutOfState: number;
  estimatedLivingAndBooksAnnual: number;
  percentReceivingGrants: number;
  grant25thPercentile: number;
  grant50thPercentile: number;
  grant75thPercentile: number;
  percentFullOrMoreTuition: number;
  hasConditionalScholarships: boolean;
  conditionalEliminatedPercent?: number;
  lrapQualityScore: LrapQuality;
  lrapNotes: string;
  namedScholarships: string;
}

export interface CareerAndBarOutcomes {
  firstTimeBarPassRate: number;
  twoYearUltimateBarPassRate: number;
  topBarJurisdictions: string[];
  employedAt10MonthsPercent: number;
  bigLawPercent: number;
  federalClerkshipPercent: number;
  publicInterestPercent: number;
  governmentPercent: number;
  blPlusFcScore: number;
  piPlusGovScore: number;
  medianPrivateSectorSalary: number;
  medianPublicInterestSalary: number;
}

export interface LawSchool {
  id: string;
  schoolName: string;
  universityName: string;
  tier: SchoolTier;
  usNewsRankApprox: number;
  state: RegionState;
  actualStateCode: string;
  city: string;
  isPublic: boolean;
  estimatedDriveHoursFromHome: number;
  lawSchoolUrl: string;
  aba509Url: string;
  admissionsEmail: string;
  admissionsPhone?: string;
  admissions: Aba509Admissions;
  financials: FinancialAndScholarshipProfile;
  outcomes: CareerAndBarOutcomes;
  notableClinicsAndCenters: string[];
  strengthsSummary: string;
}

export function classifyAdmissionChance(
  lsat: number,
  gpa: number,
  school: LawSchool
): AdmissionChance {
  const { lsat25, lsat50, lsat75, gpa25, gpa50, gpa75 } = school.admissions;

  const lsatAbove75 = lsat >= lsat75;
  const lsatAtOrAbove50 = lsat >= lsat50;
  const lsatAtOrAbove25 = lsat >= lsat25;

  const gpaAbove75 = gpa >= gpa75;
  const gpaAtOrAbove50 = gpa >= gpa50;
  const gpaAtOrAbove25 = gpa >= gpa25;

  // Safety: at or above 75th on both, or 75th+ on LSAT and 50th+ on GPA at non-T14
  if (
    (lsatAbove75 && gpaAtOrAbove50 && school.tier !== 'T14') ||
    (lsat >= lsat75 + 1 && gpa >= gpa75)
  ) {
    return 'Safety';
  }

  // Target: at or above median on both LSAT and GPA
  if (lsatAtOrAbove50 && gpaAtOrAbove50) {
    return 'Target';
  }

  // Splitter: LSAT at/above median, GPA below median
  if (lsatAtOrAbove50 && !gpaAtOrAbove50) {
    return 'Splitter';
  }

  // Reverse Splitter: GPA at/above median, LSAT below median (but within range)
  if (gpaAtOrAbove50 && lsat >= lsat25 - 1) {
    return 'Reverse Splitter';
  }

  // Reach: between 25th and 50th or slightly below 25th
  if (lsatAtOrAbove25 || (gpaAtOrAbove25 && lsat >= lsat25 - 3)) {
    return 'Reach';
  }

  return 'High Reach';
}

export interface ScholarshipEstimate {
  estimatedAnnualGrant: number;
  tierLabel: string;
  annualTuitionUsed: number;
  annualTotalCOA: number;
  annualNetCOA: number;
  threeYearGrossCOA: number;
  threeYearTotalGrant: number;
  threeYearNetDebt: number;
}

export function estimateScholarshipAndCOA(
  lsat: number,
  gpa: number,
  school: LawSchool,
  customAnnualGrantOverride?: number,
  annualFamilyContribution = 0
): ScholarshipEstimate {
  const { lsat25, lsat50, lsat75, gpa50, gpa75 } = school.admissions;
  const {
    tuitionInState,
    tuitionOutOfState,
    estimatedLivingAndBooksAnnual,
    grant25thPercentile,
    grant50thPercentile,
    grant75thPercentile,
  } = school.financials;

  // Default public in-state tuition baseline uses PA residency for regional comparison
  const isInStatePA = school.actualStateCode === 'PA' && school.isPublic;
  const annualTuitionUsed = isInStatePA ? tuitionInState : tuitionOutOfState;
  const annualTotalCOA = annualTuitionUsed + estimatedLivingAndBooksAnnual;

  let estimatedAnnualGrant = 0;
  let tierLabel = 'No Merit Estimate (<25th)';

  if (typeof customAnnualGrantOverride === 'number' && customAnnualGrantOverride >= 0) {
    estimatedAnnualGrant = Math.min(annualTuitionUsed, customAnnualGrantOverride);
    tierLabel = 'Custom / Actual Offer';
  } else if (lsat >= lsat75 + 2 && gpa >= gpa75) {
    estimatedAnnualGrant = Math.min(
      annualTuitionUsed,
      Math.max(grant75thPercentile, Math.round(annualTuitionUsed * 0.85))
    );
    tierLabel = '75th+ Dean’s / Full-Tuition Tier';
  } else if (lsat >= lsat75 && gpa >= gpa50) {
    estimatedAnnualGrant = Math.min(annualTuitionUsed, grant75thPercentile);
    tierLabel = '75th Percentile Grant Estimate';
  } else if (lsat >= lsat50 && gpa >= gpa50) {
    estimatedAnnualGrant = Math.min(annualTuitionUsed, grant50thPercentile);
    tierLabel = '50th Percentile (Median) Grant';
  } else if (lsat >= lsat50 || gpa >= gpa75) {
    estimatedAnnualGrant = Math.min(
      annualTuitionUsed,
      Math.round((grant25thPercentile + grant50thPercentile) / 2)
    );
    tierLabel = 'Splitter / Mid-Tier Merit Grant';
  } else if (lsat >= lsat25) {
    estimatedAnnualGrant = Math.min(annualTuitionUsed, grant25thPercentile);
    tierLabel = '25th Percentile Grant Estimate';
  }

  const annualNetCOA = Math.max(
    0,
    annualTotalCOA - estimatedAnnualGrant - annualFamilyContribution
  );
  const threeYearGrossCOA = annualTotalCOA * 3;
  const threeYearTotalGrant = estimatedAnnualGrant * 3;
  const threeYearNetDebt = annualNetCOA * 3;

  return {
    estimatedAnnualGrant,
    tierLabel,
    annualTuitionUsed,
    annualTotalCOA,
    annualNetCOA,
    threeYearGrossCOA,
    threeYearTotalGrant,
    threeYearNetDebt,
  };
}
