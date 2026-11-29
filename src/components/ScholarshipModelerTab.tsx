import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  ShieldCheck,
  ShieldAlert,
  HeartHandshake,
  Briefcase,
  Star,
  Mail,
  RotateCcw,
} from 'lucide-react';
import {
  estimateScholarshipAndCOA,
  LawSchool,
  LrapQuality,
} from '../types/lawSchool';
import { CandidateProfile } from '../types/applicant';
import { IS_DEMO_MODE } from '../utils/demoMode';

interface ScholarshipModelerTabProps {
  schools: LawSchool[];
  profile: CandidateProfile;
  favoriteSchoolIds: string[];
  customGrantOverrides: Record<string, number>;
  onUpdateProfile: (next: CandidateProfile) => void;
  onUpdateCustomGrant: (schoolId: string, amount: number | undefined) => void;
  onResetAllCustomGrants: () => void;
  onSelectSchool: (school: LawSchool) => void;
  onDraftNegotiationEmail: (school: LawSchool) => void;
}

type ModelerFilter = 'ALL' | 'FAVORITES' | 'NO_CONDITIONAL' | 'ELITE_LRAP';

const lrapBadgeStyle: Record<LrapQuality, string> = {
  Elite: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  Strong: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Standard: 'bg-blue-50 text-blue-700 border-blue-200',
  Limited: 'bg-slate-100 text-slate-600 border-slate-200',
};

/**
 * Standard 10-year (120 months) fixed loan amortization at 7.5% interest.
 */
function calculateStandardMonthlyPayment(principal: number): number {
  if (principal <= 0) return 0;
  const r = 0.075 / 12;
  const n = 120;
  return Math.round((principal * r) / (1 - Math.pow(1 + r, -n)));
}

/**
 * Estimates monthly out-of-pocket payment on an Income-Driven Repayment (IDR/SAVE/IBR)
 * plan in Public Interest / Government + School LRAP coverage.
 */
function calculatePublicInterestMonthlyOutOfPocket(
  school: LawSchool,
  startingPublicInterestSalary: number,
  standardMonthly: number
): { monthlyOutOfPocket: number; note: string } {
  if (standardMonthly === 0) {
    return { monthlyOutOfPocket: 0, note: 'Debt-Free at Graduation' };
  }
  // Federal IDR payment (~10% of discretionary income above ~$33,885 poverty threshold)
  const discretionary = Math.max(0, startingPublicInterestSalary - 33885);
  const rawIdrMonthly = Math.round((discretionary * 0.1) / 12);

  if (
    school.financials.lrapQualityScore === 'Elite' &&
    startingPublicInterestSalary <= 95000
  ) {
    return {
      monthlyOutOfPocket: 0,
      note: '100% Covered by School Elite LRAP + PSLF',
    };
  }
  if (
    school.financials.lrapQualityScore === 'Strong' &&
    startingPublicInterestSalary <= 85000
  ) {
    return {
      monthlyOutOfPocket: Math.round(rawIdrMonthly * 0.35),
      note: '~65% Covered by School LRAP + 10-Yr Tax-Free PSLF',
    };
  }
  return {
    monthlyOutOfPocket: rawIdrMonthly,
    note: 'Federal IDR + 10-Yr Public Service Loan Forgiveness (PSLF)',
  };
}

export const ScholarshipModelerTab: React.FC<ScholarshipModelerTabProps> = ({
  schools,
  profile,
  favoriteSchoolIds,
  customGrantOverrides,
  onUpdateProfile,
  onUpdateCustomGrant,
  onResetAllCustomGrants,
  onSelectSchool,
  onDraftNegotiationEmail,
}) => {
  const [filterMode, setFilterMode] = useState<ModelerFilter>('ALL');

  const filteredSchools = useMemo(() => {
    const list = schools.filter((s) => {
      if (filterMode === 'FAVORITES') return favoriteSchoolIds.includes(s.id);
      if (filterMode === 'NO_CONDITIONAL')
        return !s.financials.hasConditionalScholarships;
      if (filterMode === 'ELITE_LRAP')
        return (
          s.financials.lrapQualityScore === 'Elite' ||
          s.financials.lrapQualityScore === 'Strong'
        );
      return true;
    });

    return [...list].sort((a, b) => {
      const aFav = favoriteSchoolIds.includes(a.id) ? 0 : 1;
      const bFav = favoriteSchoolIds.includes(b.id) ? 0 : 1;
      if (aFav !== bFav) return aFav - bFav;

      const aEst = estimateScholarshipAndCOA(
        profile.lsatScore,
        profile.cumulativeGpa,
        a,
        customGrantOverrides[a.id],
        profile.annualFamilyContribution
      );
      const bEst = estimateScholarshipAndCOA(
        profile.lsatScore,
        profile.cumulativeGpa,
        b,
        customGrantOverrides[b.id],
        profile.annualFamilyContribution
      );
      return aEst.threeYearNetDebt - bEst.threeYearNetDebt;
    });
  }, [
    schools,
    filterMode,
    favoriteSchoolIds,
    profile.lsatScore,
    profile.cumulativeGpa,
    profile.annualFamilyContribution,
    customGrantOverrides,
  ]);

  const overrideCount = Object.keys(customGrantOverrides).length;

  return (
    <div className="space-y-6">
      {/* Top Educational Banner: Public Interest LRAP/PSLF vs. BigLaw Debt Strategy */}
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-emerald-50 p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h3 className="text-base font-bold text-slate-900">
              3-Year Merit Scholarship, Net Debt &amp; Public Interest LRAP /
              PSLF Modeler
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Law school financing works along two distinct tracks depending on{' '}
              {IS_DEMO_MODE ? "the applicant's" : "Kate's"} career path:
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-emerald-200 bg-white/90 p-3">
                <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <HeartHandshake className="h-4 w-4 text-emerald-600" />
                  Path A: Public Interest / Government
                </div>
                <p className="mt-1 text-slate-600">
                  Target either <strong>Full-Tuition Merit Grants</strong> (e.g.,
                  Temple, Penn State Dickinson, Villanova, CUNY, American PIPS)
                  or <strong>T14 Elite 100% LRAP + Federal PSLF</strong> (e.g.,
                  Penn Toll, NYU Root-Tilden, Georgetown Blume, Yale COAP).
                </p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-white/90 p-3">
                <div className="flex items-center gap-1.5 font-bold text-blue-900">
                  <Briefcase className="h-4 w-4 text-blue-600" />
                  Path B: BigLaw / Federal Clerkship
                </div>
                <p className="mt-1 text-slate-600">
                  Evaluates standard 10-year monthly loan repayment against the
                  school&apos;s median private-sector starting salary ($165k–$225k
                  Cravath scale) and <strong>BL+FC%</strong> placement rate.
                </p>
              </div>
            </div>
          </div>

          {/* Family Contribution & Override Controls */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <label className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-[#1E3A8A]" />
                  Annual Family / 529 Contribution
                </span>
                <span className="text-sm font-extrabold text-[#1E3A8A]">
                  ${profile.annualFamilyContribution.toLocaleString()}/yr
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={50000}
                step={2500}
                value={profile.annualFamilyContribution}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    annualFamilyContribution: Number(e.target.value),
                  })
                }
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#1E3A8A]"
              />
              <p className="mt-1.5 text-[11px] text-slate-500">
                Deducts ${profile.annualFamilyContribution.toLocaleString()}/yr (
                ${(profile.annualFamilyContribution * 3).toLocaleString()} over
                3 years) from projected student loan borrowing.
              </p>
            </div>

            {overrideCount > 0 && (
              <button
                type="button"
                onClick={onResetAllCustomGrants}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset {overrideCount} Custom Grant Override(s)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `All Law Schools (${schools.length})` },
              {
                id: 'FAVORITES',
                label: `Starred Favorites (${favoriteSchoolIds.length})`,
              },
              {
                id: 'NO_CONDITIONAL',
                label: 'Guaranteed (Non-Conditional) Scholarships Only',
              },
              {
                id: 'ELITE_LRAP',
                label: 'Elite / Strong Public Interest LRAP',
              },
            ] as { id: ModelerFilter; label: string }[]
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterMode(btn.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterMode === btn.id
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">
          Sorted by Favorites &amp; Lowest 3-Year Net Borrowing
        </span>
      </div>

      {/* Financial Comparison Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Law School</th>
                <th className="px-3 py-3.5">Annual Tuition + Living</th>
                <th className="px-3 py-3.5">ABA 509 Grants (25 / 50 / 75)</th>
                <th className="px-3 py-3.5">
                  {IS_DEMO_MODE
                    ? 'Est. / Actual Grant ($/yr)'
                    : "Kate's Est. / Actual Grant ($/yr)"}
                </th>
                <th className="px-3 py-3.5">3-Year Total Net Debt</th>
                <th className="px-3 py-3.5">
                  Path A: Public Interest + LRAP /mo
                </th>
                <th className="px-3 py-3.5">Path B: Standard 10-Yr /mo</th>
                <th className="px-4 py-3.5 text-right">Negotiate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredSchools.map((school) => {
                const isFav = favoriteSchoolIds.includes(school.id);
                const customGrant = customGrantOverrides[school.id];
                const est = estimateScholarshipAndCOA(
                  profile.lsatScore,
                  profile.cumulativeGpa,
                  school,
                  customGrant,
                  profile.annualFamilyContribution
                );
                const standardMonthly = calculateStandardMonthlyPayment(
                  est.threeYearNetDebt
                );
                const piRepay = calculatePublicInterestMonthlyOutOfPocket(
                  school,
                  school.outcomes.medianPublicInterestSalary,
                  standardMonthly
                );

                return (
                  <tr
                    key={school.id}
                    className={
                      isFav
                        ? 'bg-amber-50/40 hover:bg-amber-50/70'
                        : 'hover:bg-slate-50'
                    }
                  >
                    {/* School */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-2">
                        {isFav && (
                          <Star className="mt-0.5 h-4 w-4 shrink-0 fill-amber-400 text-amber-500" />
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectSchool(school)}
                            className="font-semibold text-slate-900 hover:text-[#1E3A8A] hover:underline text-left"
                          >
                            {school.schoolName}
                          </button>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span>
                              {school.city}, {school.actualStateCode}
                            </span>
                            <span>&bull;</span>
                            {school.financials.hasConditionalScholarships ? (
                              <span className="inline-flex items-center gap-0.5 text-rose-700 font-semibold">
                                <ShieldAlert className="h-3 w-3" />
                                Conditional Risk
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold">
                                <ShieldCheck className="h-3 w-3" />
                                3-Yr Guaranteed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Annual Gross COA */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        ${est.annualTotalCOA.toLocaleString()}/yr
                      </div>
                      <div className="text-[11px] text-slate-500">
                        ${est.annualTuitionUsed.toLocaleString()} tuition + $
                        {school.financials.estimatedLivingAndBooksAnnual.toLocaleString()}{' '}
                        living
                      </div>
                    </td>

                    {/* ABA 509 Grants */}
                    <td className="px-3 py-3.5 whitespace-nowrap text-xs">
                      <div className="font-medium text-slate-800">
                        $
                        {(
                          school.financials.grant25thPercentile / 1000
                        ).toFixed(0)}
                        k /{' '}
                        <strong>
                          $
                          {(
                            school.financials.grant50thPercentile / 1000
                          ).toFixed(0)}
                          k
                        </strong>{' '}
                        / $
                        {(
                          school.financials.grant75thPercentile / 1000
                        ).toFixed(0)}
                        k
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {school.financials.percentReceivingGrants}% get aid &bull;{' '}
                        <strong>
                          {school.financials.percentFullOrMoreTuition}% Full
                        </strong>
                      </div>
                    </td>

                    {/* Editable Estimated / Actual Grant */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-emerald-700">
                          $
                        </span>
                        <input
                          type="number"
                          step={1000}
                          min={0}
                          value={
                            typeof customGrant === 'number'
                              ? customGrant
                              : est.estimatedAnnualGrant
                          }
                          onChange={(e) =>
                            onUpdateCustomGrant(
                              school.id,
                              Number(e.target.value)
                            )
                          }
                          className={`w-24 rounded-lg border px-2 py-1 text-xs font-bold focus:outline-none ${
                            typeof customGrant === 'number'
                              ? 'border-amber-400 bg-amber-50 text-amber-950'
                              : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                          }`}
                        />
                        {typeof customGrant === 'number' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCustomGrant(school.id, undefined)
                            }
                            className="text-[10px] font-semibold text-slate-500 hover:text-rose-600"
                            title="Reset to automated ABA 509 estimate"
                          >
                            Auto
                          </button>
                        )}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {est.tierLabel}
                      </div>
                    </td>

                    {/* 3-Yr Net Debt */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="text-base font-extrabold text-slate-900">
                        ${est.threeYearNetDebt.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-emerald-700">
                        3-Yr Grant: ${est.threeYearTotalGrant.toLocaleString()}
                      </div>
                    </td>

                    {/* Path A: Public Interest + LRAP */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-emerald-900">
                          ${piRepay.monthlyOutOfPocket.toLocaleString()}/mo
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                            lrapBadgeStyle[school.financials.lrapQualityScore]
                          }`}
                        >
                          {school.financials.lrapQualityScore} LRAP
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 max-w-[200px] truncate">
                        {piRepay.note}
                      </div>
                    </td>

                    {/* Path B: Standard 10-Yr */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        ${standardMonthly.toLocaleString()}/mo
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Priv. Median: $
                        {school.outcomes.medianPrivateSectorSalary.toLocaleString()}
                        /yr
                      </div>
                    </td>

                    {/* Negotiate CTA */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => onDraftNegotiationEmail(school)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A8A]/20 bg-[#1E3A8A]/5 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Reconsider
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
