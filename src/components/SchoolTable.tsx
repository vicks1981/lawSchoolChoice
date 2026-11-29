import React from 'react';
import {
  Mail,
  ExternalLink,
  ChevronRight,
  Scale,
  Clock,
  MessageSquare,
  Star,
  ArrowUpDown,
  ShieldAlert,
  ShieldCheck,
  HeartHandshake,
  Briefcase,
} from 'lucide-react';
import {
  AdmissionChance,
  classifyAdmissionChance,
  estimateScholarshipAndCOA,
  LawSchool,
  SchoolTier,
} from '../types/lawSchool';
import { ApplicationStatus } from '../types/applicant';
import { SortField } from './FilterBar';
import { IS_DEMO_MODE } from '../utils/demoMode';

interface SchoolTableProps {
  schools: LawSchool[];
  candidateLsat: number;
  candidateGpa: number;
  annualFamilyContribution: number;
  favoriteSchoolIds: string[];
  comparisonSchoolIds: string[];
  customGrantOverrides: Record<string, number>;
  applicationStatuses: Record<string, ApplicationStatus>;
  outreachCountsBySchool: Record<string, number>;
  customNotesBySchool: Record<string, string>;
  sortBy: SortField;
  sortAsc: boolean;
  onSortColumn: (field: SortField) => void;
  onToggleFavorite: (schoolId: string) => void;
  onToggleComparison: (schoolId: string) => void;
  onSelectSchool: (school: LawSchool) => void;
  onDraftOutreach: (school: LawSchool) => void;
}

const tierBadgeStyle: Record<SchoolTier, string> = {
  T14: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  'Tier 1 (Top 35)': 'bg-blue-100 text-blue-800 border-blue-200',
  'Tier 2 (Top 75)': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Regional: 'bg-slate-100 text-slate-700 border-slate-300',
};

const chanceBadgeStyle: Record<AdmissionChance, string> = {
  Safety: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Target: 'bg-blue-100 text-blue-800 border-blue-300',
  Splitter: 'bg-teal-100 text-teal-800 border-teal-300',
  'Reverse Splitter': 'bg-amber-100 text-amber-900 border-amber-300',
  Reach: 'bg-orange-100 text-orange-800 border-orange-300',
  'High Reach': 'bg-rose-100 text-rose-800 border-rose-300',
};

export const SchoolTable: React.FC<SchoolTableProps> = ({
  schools,
  candidateLsat,
  candidateGpa,
  annualFamilyContribution,
  favoriteSchoolIds,
  comparisonSchoolIds,
  customGrantOverrides,
  applicationStatuses,
  outreachCountsBySchool,
  customNotesBySchool,
  sortBy,
  sortAsc,
  onSortColumn,
  onToggleFavorite,
  onToggleComparison,
  onSelectSchool,
  onDraftOutreach,
}) => {
  if (schools.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <Scale className="mx-auto h-10 w-10 text-slate-300" />
        <h3 className="mt-3 text-base font-semibold text-slate-800">
          No law schools match your current filters
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try toggling off Favorites Only, increasing the Max 3-Year Net Cost
          slider, or resetting state/career filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSortColumn('schoolName')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Law School &amp; Location</span>
                    <ArrowUpDown
                      className={`h-3.5 w-3.5 ${
                        sortBy === 'schoolName'
                          ? 'text-[#1E3A8A]'
                          : 'text-slate-400'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSortColumn('rank')}
                    title="Sort by US News Rank"
                    className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold normal-case ${
                      sortBy === 'rank'
                        ? 'bg-[#1E3A8A] text-white'
                        : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Rank {sortBy === 'rank' ? (sortAsc ? '↑' : '↓') : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSortColumn('driveTime')}
                    title="Sort by Drive Time from Home"
                    className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold normal-case ${
                      sortBy === 'driveTime'
                        ? 'bg-[#1E3A8A] text-white'
                        : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Clock className="h-2.5 w-2.5" />
                    Drive {sortBy === 'driveTime' ? (sortAsc ? '↑' : '↓') : ''}
                  </button>
                </div>
              </th>
              <th className="px-3 py-3.5">
                <button
                  type="button"
                  onClick={() => onSortColumn('lsat50')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>ABA 509 Medians</span>
                  <ArrowUpDown
                    className={`h-3.5 w-3.5 ${
                      sortBy === 'lsat50' ? 'text-[#1E3A8A]' : 'text-slate-400'
                    }`}
                  />
                </button>
              </th>
              <th className="px-3 py-3.5">
                {IS_DEMO_MODE ? 'Admission Chance' : "Kate's Chance"}
              </th>
              <th className="px-3 py-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSortColumn('piPlusGov')}
                    title="Sort by Public Interest + Government %"
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Career Tracks</span>
                    <ArrowUpDown
                      className={`h-3.5 w-3.5 ${
                        sortBy === 'piPlusGov' || sortBy === 'blPlusFc'
                          ? 'text-[#1E3A8A]'
                          : 'text-slate-400'
                      }`}
                    />
                  </button>
                </div>
              </th>
              <th className="px-3 py-3.5">Aid &amp; LRAP Safety</th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onSortColumn('netDebt3Yr')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Est. 3-Yr Net Cost</span>
                  <ArrowUpDown
                    className={`h-3.5 w-3.5 ${
                      sortBy === 'netDebt3Yr'
                        ? 'text-[#1E3A8A]'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
              </th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {schools.map((school) => {
              const isFavorite = favoriteSchoolIds.includes(school.id);
              const isCompared = comparisonSchoolIds.includes(school.id);
              const chance = classifyAdmissionChance(
                candidateLsat,
                candidateGpa,
                school
              );
              const customGrant = customGrantOverrides[school.id];
              const finEst = estimateScholarshipAndCOA(
                candidateLsat,
                candidateGpa,
                school,
                customGrant,
                annualFamilyContribution
              );
              const appStatus = applicationStatuses[school.id];
              const outreachCount = outreachCountsBySchool[school.id] || 0;
              const hasCustomNote = Boolean(
                customNotesBySchool[school.id]?.trim()
              );

              const lsatDiff = candidateLsat - school.admissions.lsat50;
              const gpaDiff = candidateGpa - school.admissions.gpa50;

              return (
                <tr
                  key={school.id}
                  className={`transition-colors ${
                    isFavorite
                      ? 'bg-amber-50/40 hover:bg-amber-50/70'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* 1. Law School & Location */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(school.id)}
                          title={
                            isFavorite
                              ? 'Remove from Favorites'
                              : 'Add to Top-Choice Favorites'
                          }
                          className="mt-0.5 rounded-md p-1 text-slate-400 transition-colors hover:bg-amber-100/60 hover:text-amber-500"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              isFavorite
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300 hover:text-amber-400'
                            }`}
                          />
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectSchool(school)}
                              className="font-semibold text-slate-900 hover:text-[#1E3A8A] hover:underline text-left"
                            >
                              {school.schoolName}
                            </button>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span
                              className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                tierBadgeStyle[school.tier]
                              }`}
                            >
                              #{school.usNewsRankApprox} &bull; {school.tier}
                            </span>
                            <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                              {school.actualStateCode}
                            </span>
                            <span>{school.city}</span>
                            <span>&bull;</span>
                            <span
                              className={`inline-flex items-center gap-0.5 font-medium ${
                                school.estimatedDriveHoursFromHome <= 4
                                  ? 'text-emerald-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {school.estimatedDriveHoursFromHome}h
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {appStatus && appStatus !== 'Researching' && (
                          <span className="inline-flex items-center rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 border border-indigo-200">
                            {appStatus}
                          </span>
                        )}
                        <div className="flex items-center gap-1">
                          {hasCustomNote && (
                            <span
                              title="Has saved visit/scouting note"
                              className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200"
                            >
                              Note
                            </span>
                          )}
                          {outreachCount > 0 && (
                            <span
                              title={`${outreachCount} outreach log(s)`}
                              className="inline-flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 border border-blue-200"
                            >
                              <MessageSquare className="h-3 w-3" />
                              {outreachCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* 2. ABA 509 Medians (25 / 50 / 75) */}
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-slate-800">LSAT:</span>
                      <span className="text-slate-500">
                        {school.admissions.lsat25} /
                      </span>
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-bold text-white">
                        {school.admissions.lsat50}
                      </span>
                      <span className="text-slate-500">
                        / {school.admissions.lsat75}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          lsatDiff >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        ({lsatDiff >= 0 ? `+${lsatDiff}` : lsatDiff})
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-slate-800">GPA:</span>
                      <span className="text-slate-500">
                        {school.admissions.gpa25.toFixed(2)} /
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-900 border border-slate-300">
                        {school.admissions.gpa50.toFixed(2)}
                      </span>
                      <span className="text-slate-500">
                        / {school.admissions.gpa75.toFixed(2)}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          gpaDiff >= 0 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        ({gpaDiff >= 0 ? `+${gpaDiff.toFixed(2)}` : gpaDiff.toFixed(2)})
                      </span>
                    </div>
                  </td>

                  {/* 3. Dynamic Admission Chance */}
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        chanceBadgeStyle[chance]
                      }`}
                    >
                      {chance}
                    </span>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Accept: {school.admissions.acceptanceRate}% &bull; 1L:{' '}
                      {school.admissions.classSize1L}
                    </div>
                  </td>

                  {/* 4. Career Tracks (PI+Gov vs BL+FC) & Bar Passage */}
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        title="Combined Public Interest + Federal/State/Local Government placement"
                        className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 border border-emerald-200"
                      >
                        <HeartHandshake className="h-3 w-3 text-emerald-600" />
                        PI+Gov: {school.outcomes.piPlusGovScore}%
                      </span>
                      <span
                        title="Combined BigLaw (501+ attorneys) + Article III Federal Clerkships"
                        className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 font-bold text-blue-800 border border-blue-200"
                      >
                        <Briefcase className="h-3 w-3 text-blue-600" />
                        BL+FC: {school.outcomes.blPlusFcScore}%
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Bar: <strong>{school.outcomes.twoYearUltimateBarPassRate}%</strong>{' '}
                      ({school.outcomes.topBarJurisdictions.join('/')})
                    </div>
                  </td>

                  {/* 5. Aid & LRAP Safety */}
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {school.financials.hasConditionalScholarships ? (
                        <span
                          title={`Warning: Uses conditional scholarships (${school.financials.conditionalEliminatedPercent || 15}% reduced/eliminated in 1L)`}
                          className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-800 border border-rose-200"
                        >
                          <ShieldAlert className="h-3 w-3 text-rose-600" />
                          Conditional Risk
                        </span>
                      ) : (
                        <span
                          title="All merit scholarships are guaranteed for 3 years in good academic standing"
                          className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200"
                        >
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          3-Yr Guaranteed
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      LRAP: <strong>{school.financials.lrapQualityScore}</strong>{' '}
                      &bull; {school.financials.percentFullOrMoreTuition}% Full Tuition
                    </div>
                  </td>

                  {/* 6. Est. 3-Yr Net Cost */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-slate-900">
                      ${finEst.threeYearNetDebt.toLocaleString()}
                      <span className="text-xs font-normal text-slate-500">
                        {' '}
                        / 3 yrs
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-emerald-700">
                      Est. Grant: ${finEst.estimatedAnnualGrant.toLocaleString()}
                      /yr
                    </div>
                  </td>

                  {/* 7. Actions */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleComparison(school.id)}
                        title={
                          isCompared
                            ? 'Remove from Head-to-Head Comparison'
                            : 'Add to Head-to-Head Comparison (up to 4)'
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                          isCompared
                            ? 'border-indigo-500 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isCompared ? 'Comparing ✓' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDraftOutreach(school)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A8A]/20 bg-[#1E3A8A]/5 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectSchool(school)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        Details
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={school.aba509Url}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Official ABA 509 Required Disclosures"
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
