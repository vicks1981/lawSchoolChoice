import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  classifyAdmissionChance,
  estimateScholarshipAndCOA,
  type LawSchool,
} from '../src/types/lawSchool.ts';
import { detectDemoMode, getDisplayFirstName } from '../src/utils/demoMode.ts';

const schoolsPath = path.resolve(process.cwd(), 'src', 'data', 'schools.json');
const schools: LawSchool[] = JSON.parse(fs.readFileSync(schoolsPath, 'utf-8'));

const samplePrivateSchool: LawSchool = {
  id: 'sample-private',
  schoolName: 'Sample Private Law School',
  universityName: 'Sample University',
  tier: 'Tier 1 (Top 35)',
  usNewsRankApprox: 30,
  state: 'PA',
  actualStateCode: 'PA',
  city: 'Philadelphia',
  isPublic: false,
  estimatedDriveHoursFromHome: 0.5,
  lawSchoolUrl: 'https://example.edu/law',
  aba509Url: 'https://example.edu/aba509',
  admissionsEmail: 'admissions@example.edu',
  admissions: {
    lsat25: 160,
    lsat50: 164,
    lsat75: 166,
    gpa25: 3.55,
    gpa50: 3.72,
    gpa75: 3.85,
    acceptanceRate: 30,
    classSize1L: 220,
    applicationDeadlineRegular: '2029-03-01',
    applicationFee: 75,
  },
  financials: {
    tuitionInState: 60000,
    tuitionOutOfState: 60000,
    estimatedLivingAndBooksAnnual: 25000,
    percentReceivingGrants: 85,
    grant25thPercentile: 20000,
    grant50thPercentile: 30000,
    grant75thPercentile: 42000,
    percentFullOrMoreTuition: 12,
    hasConditionalScholarships: false,
    lrapQualityScore: 'Strong',
    lrapNotes: 'Standard LRAP',
    namedScholarships: 'Public Interest Scholars',
  },
  outcomes: {
    firstTimeBarPassRate: 88,
    twoYearUltimateBarPassRate: 95,
    topBarJurisdictions: ['PA', 'NJ'],
    employedAt10MonthsPercent: 91,
    bigLawPercent: 32,
    federalClerkshipPercent: 6,
    publicInterestPercent: 14,
    governmentPercent: 16,
    blPlusFcScore: 38,
    piPlusGovScore: 30,
    medianPrivateSectorSalary: 190000,
    medianPublicInterestSalary: 68000,
  },
  notableClinicsAndCenters: ['Civil Justice Clinic'],
  strengthsSummary: 'Strong regional placement.',
};

const samplePublicPASchool: LawSchool = {
  ...samplePrivateSchool,
  id: 'sample-public-pa',
  isPublic: true,
  financials: {
    ...samplePrivateSchool.financials,
    tuitionInState: 30000,
    tuitionOutOfState: 46000,
  },
};

const sampleT14School: LawSchool = {
  ...samplePrivateSchool,
  id: 'sample-t14',
  tier: 'T14',
  admissions: {
    ...samplePrivateSchool.admissions,
    lsat25: 169,
    lsat50: 172,
    lsat75: 174,
    gpa25: 3.78,
    gpa50: 3.9,
    gpa75: 3.96,
  },
};

describe('classifyAdmissionChance', () => {
  it('classifies non-T14 Safety when LSAT >= 75th and GPA >= 50th', () => {
    assert.equal(classifyAdmissionChance(166, 3.72, samplePrivateSchool), 'Safety');
  });

  it('prevents T14 from being Safety unless LSAT >= 75th+1 and GPA >= 75th', () => {
    assert.equal(classifyAdmissionChance(174, 3.91, sampleT14School), 'Target');
    assert.equal(classifyAdmissionChance(175, 3.96, sampleT14School), 'Safety');
  });

  it('classifies Target, Splitter, Reverse Splitter, Reach, and High Reach accurately', () => {
    assert.equal(classifyAdmissionChance(164, 3.75, samplePrivateSchool), 'Target');
    assert.equal(classifyAdmissionChance(165, 3.4, samplePrivateSchool), 'Splitter');
    assert.equal(classifyAdmissionChance(159, 3.8, samplePrivateSchool), 'Reverse Splitter');
    assert.equal(classifyAdmissionChance(160, 3.4, samplePrivateSchool), 'Reach');
    assert.equal(classifyAdmissionChance(152, 3.1, samplePrivateSchool), 'High Reach');
  });
});

describe('estimateScholarshipAndCOA', () => {
  it('applies PA in-state tuition for public PA schools and caps custom grants at tuition', () => {
    const est = estimateScholarshipAndCOA(164, 3.75, samplePublicPASchool, 50000, 5000);
    assert.equal(est.annualTuitionUsed, 30000);
    assert.equal(est.estimatedAnnualGrant, 30000);
    assert.equal(est.tierLabel, 'Custom / Actual Offer');
    assert.equal(est.annualNetCOA, 20000);
    assert.equal(est.threeYearNetDebt, 60000);
  });

  it('awards 75th+ Dean/Full-Tuition tier when LSAT >= 75th+2 and GPA >= 75th', () => {
    const est = estimateScholarshipAndCOA(168, 3.88, samplePrivateSchool);
    assert.equal(est.tierLabel, '75th+ Dean’s / Full-Tuition Tier');
    assert.equal(est.estimatedAnnualGrant, Math.round(60000 * 0.85));
    assert.equal(est.threeYearGrossCOA, 85000 * 3);
    assert.equal(est.threeYearTotalGrant, est.estimatedAnnualGrant * 3);
  });

  it('never returns negative net COA when family contribution exceeds remaining cost', () => {
    const est = estimateScholarshipAndCOA(168, 3.9, samplePublicPASchool, 30000, 40000);
    assert.equal(est.annualNetCOA, 0);
    assert.equal(est.threeYearNetDebt, 0);
  });
});

describe('demoMode helpers', () => {
  it('detects demo mode query parameters accurately', () => {
    assert.equal(detectDemoMode('?demo=true'), true);
    assert.equal(detectDemoMode('?demo=1'), true);
    assert.equal(detectDemoMode('?demo=false'), false);
    assert.equal(detectDemoMode(''), false);
  });

  it('extracts a clean display first name with fallback', () => {
    assert.equal(getDisplayFirstName('Jordan Taylor'), 'Jordan');
    assert.equal(getDisplayFirstName('   '), 'Applicant');
  });
});

describe('ABA 509 schools dataset integrity', () => {
  it('contains 60 unique schools with ordered LSAT and GPA percentiles', () => {
    assert.equal(schools.length, 60);
    const ids = new Set<string>();
    for (const s of schools) {
      assert.ok(s.id && !ids.has(s.id), `Duplicate or empty school id: ${s.id}`);
      ids.add(s.id);
      assert.ok(
        s.admissions.lsat25 <= s.admissions.lsat50 &&
          s.admissions.lsat50 <= s.admissions.lsat75,
        `Unordered LSAT percentiles for ${s.id}`
      );
      assert.ok(
        s.admissions.gpa25 <= s.admissions.gpa50 &&
          s.admissions.gpa50 <= s.admissions.gpa75,
        `Unordered GPA percentiles for ${s.id}`
      );
      assert.ok(s.financials.tuitionInState > 0 && s.financials.tuitionOutOfState > 0);
    }
  });
});
