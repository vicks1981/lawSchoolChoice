import React from 'react';
import {
  Scale,
  HeartHandshake,
  Briefcase,
  Award,
  ShieldCheck,
  ShieldAlert,
  Plus,
  X,
  ExternalLink,
  Mail,
  Clock,
} from 'lucide-react';
import {
  classifyAdmissionChance,
  estimateScholarshipAndCOA,
  LawSchool,
} from '../types/lawSchool';
import { CandidateProfile } from '../types/applicant';
import { IS_DEMO_MODE } from '../utils/demoMode';

interface OutcomesComparisonTabProps {
  schools: LawSchool[];
  comparisonSchoolIds: string[];
  profile: CandidateProfile;
  customGrantOverrides: Record<string, number>;
  onToggleComparison: (schoolId: string) => void;
  onSetComparisonSchools: (ids: string[]) => void;
  onSelectSchool: (school: LawSchool) => void;
  onDraftOutreach: (school: LawSchool, templateId?: string) => void;
}

export const OutcomesComparisonTab: React.FC<OutcomesComparisonTabProps> = ({
  schools,
  comparisonSchoolIds,
  profile,
  customGrantOverrides,
  onToggleComparison,
  onSetComparisonSchools,
  onSelectSchool,
  onDraftOutreach,
}) => {
  const comparedSchools = comparisonSchoolIds
    .map((id) => schools.find((s) => s.id === id))
    .filter((s): s is LawSchool => Boolean(s));

  const presets: { label: string; ids: string[] }[] = [
    {
      label: IS_DEMO_MODE
        ? 'Philly Metro Top 4 (Penn, Villanova, Temple, Drexel)'
        : 'Philly / Delco Top 4 (Penn, Villanova, Temple, Drexel)',
      ids: ['penn-carey', 'villanova-widger', 'temple-beasley', 'drexel-kline'],
    },
    {
      label: 'D.C. Policy & Public Interest (Georgetown, GW, American, Maryland)',
      ids: ['georgetown-gulc', 'gw-law', 'american-wcl', 'maryland-carey'],
    },
    {
      label: 'NYC Public Interest & Corporate (NYU, Fordham, Cardozo, CUNY)',
      ids: ['nyu-law', 'fordham-law', 'cardozo-law', 'cuny-law'],
    },
    {
      label: 'Full-Tuition Public Service Value (Dickinson, Temple, Rutgers, Northeastern)',
      ids: [
        'psu-dickinson',
        'temple-beasley',
        'rutgers-law',
        'northeastern-law',
      ],
    },
  ];

  const availableToAdd = schools.filter(
    (s) => !comparisonSchoolIds.includes(s.id)
  );

  return (
    <div className="space-y-6">
      {/* Header & Quick Comparison Presets */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Head-to-Head Career Outcomes, Public Interest &amp; Bar Passage
              Matrix
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Compare up to 4 law schools side-by-side across ABA Employment
              Summary outcomes (Public Interest, Government, BigLaw, Federal
              Clerkships), Bar Passage, and 3-Year Net Cost.
            </p>
          </div>

          {comparedSchools.length < 4 && (
            <div className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#1E3A8A]" />
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) onToggleComparison(e.target.value);
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#1E3A8A] focus:outline-none"
              >
                <option value="">
                  + Add School to Compare ({comparedSchools.length}/4)...
                </option>
                {availableToAdd.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.schoolName} ({s.actualStateCode})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Preset Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-500">
            Quick Regional / Career Presets:
          </span>
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSetComparisonSchools(p.ids)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {comparedSchools.map((school) => {
          const chance = classifyAdmissionChance(
            profile.lsatScore,
            profile.cumulativeGpa,
            school
          );
          const fin = estimateScholarshipAndCOA(
            profile.lsatScore,
            profile.cumulativeGpa,
            school,
            customGrantOverrides[school.id],
            profile.annualFamilyContribution
          );
          const otherLegalPct = Math.max(
            0,
            Math.round(
              100 -
                school.outcomes.bigLawPercent -
                school.outcomes.federalClerkshipPercent -
                school.outcomes.publicInterestPercent -
                school.outcomes.governmentPercent
            )
          );

          return (
            <div
              key={school.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="space-y-4">
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1E3A8A]">
                      <span>#{school.usNewsRankApprox}</span>
                      <span>&bull;</span>
                      <span>
                        {school.city}, {school.actualStateCode}
                      </span>
                      <span>&bull;</span>
                      <span className="inline-flex items-center gap-0.5 text-slate-500">
                        <Clock className="h-3 w-3" />
                        {school.estimatedDriveHoursFromHome}h
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSchool(school)}
                      className="mt-1 text-left text-base font-extrabold text-slate-900 hover:text-[#1E3A8A] hover:underline"
                    >
                      {school.schoolName}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleComparison(school.id)}
                    title="Remove from Comparison"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Admissions & 3-Year Cost Snapshot */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Medians (50th)
                    </div>
                    <div className="mt-0.5 font-extrabold text-slate-900">
                      {school.admissions.lsat50} /{' '}
                      {school.admissions.gpa50.toFixed(2)}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                      {chance}
                    </div>
                  </div>
                  <div className="rounded-lg bg-blue-50/70 p-2.5">
                    <div className="text-[10px] font-bold uppercase text-[#1E3A8A]">
                      Est. 3-Yr Net Cost
                    </div>
                    <div className="mt-0.5 font-extrabold text-[#1E3A8A]">
                      ${fin.threeYearNetDebt.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[10px] text-emerald-700 font-semibold">
                      Grant: ${fin.estimatedAnnualGrant.toLocaleString()}/yr
                    </div>
                  </div>
                </div>

                {/* Stacked Employment Distribution Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Class Employment Distribution</span>
                    <span className="text-emerald-700">
                      {school.outcomes.employedAt10MonthsPercent}% Employed
                    </span>
                  </div>
                  <div className="mt-2 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{
                        width: `${school.outcomes.publicInterestPercent}%`,
                      }}
                      title={`Public Interest: ${school.outcomes.publicInterestPercent}%`}
                      className="bg-emerald-500"
                    />
                    <div
                      style={{ width: `${school.outcomes.governmentPercent}%` }}
                      title={`Government: ${school.outcomes.governmentPercent}%`}
                      className="bg-teal-600"
                    />
                    <div
                      style={{ width: `${school.outcomes.bigLawPercent}%` }}
                      title={`BigLaw (501+): ${school.outcomes.bigLawPercent}%`}
                      className="bg-blue-600"
                    />
                    <div
                      style={{
                        width: `${school.outcomes.federalClerkshipPercent}%`,
                      }}
                      title={`Federal Clerkships: ${school.outcomes.federalClerkshipPercent}%`}
                      className="bg-indigo-600"
                    />
                    <div
                      style={{ width: `${otherLegalPct}%` }}
                      title={`Mid/Small Firm, State Clerkship & Business: ${otherLegalPct}%`}
                      className="bg-slate-300"
                    />
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs">
                    <div className="flex items-center justify-between rounded bg-emerald-50 px-2 py-1">
                      <span className="font-medium text-emerald-900">
                        Public Interest
                      </span>
                      <span className="font-bold text-emerald-900">
                        {school.outcomes.publicInterestPercent}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-teal-50 px-2 py-1">
                      <span className="font-medium text-teal-900">
                        Government
                      </span>
                      <span className="font-bold text-teal-900">
                        {school.outcomes.governmentPercent}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-blue-50 px-2 py-1">
                      <span className="font-medium text-blue-900">
                        BigLaw (501+)
                      </span>
                      <span className="font-bold text-blue-900">
                        {school.outcomes.bigLawPercent}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-indigo-50 px-2 py-1">
                      <span className="font-medium text-indigo-900">
                        Fed Clerkship
                      </span>
                      <span className="font-bold text-indigo-900">
                        {school.outcomes.federalClerkshipPercent}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Combined Track Totals */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                      <HeartHandshake className="h-3.5 w-3.5" />
                      PI + Gov Combined
                    </div>
                    <div className="text-lg font-extrabold text-emerald-800">
                      {school.outcomes.piPlusGovScore}%
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-blue-800">
                      <Briefcase className="h-3.5 w-3.5" />
                      BigLaw + Fed Clerk
                    </div>
                    <div className="text-lg font-extrabold text-blue-800">
                      {school.outcomes.blPlusFcScore}%
                    </div>
                  </div>
                </div>

                {/* Bar Passage & Top Jurisdictions */}
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">
                      2-Yr Ultimate Bar Pass:
                    </span>
                    <span className="font-extrabold text-slate-900">
                      {school.outcomes.twoYearUltimateBarPassRate}%
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>1st-Time: {school.outcomes.firstTimeBarPassRate}%</span>
                    <span>
                      Top Bars:{' '}
                      <strong>
                        {school.outcomes.topBarJurisdictions.join(', ')}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Public Interest Fellowships & LRAP */}
                <div className="text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">
                      LRAP &amp; Scholarship Safety:
                    </span>
                    {school.financials.hasConditionalScholarships ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-rose-700">
                        <ShieldAlert className="h-3 w-3" />
                        Conditional
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700">
                        <ShieldCheck className="h-3 w-3" />
                        Guaranteed
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-3">
                    <strong>{school.financials.lrapQualityScore} LRAP:</strong>{' '}
                    {school.financials.namedScholarships}
                  </p>
                </div>

                {/* Clinics */}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Signature Clinics &amp; Centers
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {school.notableClinicsAndCenters.slice(0, 3).map((c, i) => (
                      <span
                        key={i}
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onDraftOutreach(school, 'publicInterest')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-900"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Inquire (PI / Visit)
                </button>
                <a
                  href={school.aba509Url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#1E3A8A]"
                >
                  ABA 509
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
