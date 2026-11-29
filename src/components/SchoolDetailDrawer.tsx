import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Mail,
  DollarSign,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  MapPin,
  Save,
  Star,
  Clock,
  HeartHandshake,
  Briefcase,
  Award,
} from 'lucide-react';
import {
  classifyAdmissionChance,
  estimateScholarshipAndCOA,
  LawSchool,
} from '../types/lawSchool';
import { AdmissionsOutreachLog, ApplicationStatus } from '../types/applicant';
import { IS_DEMO_MODE } from '../utils/demoMode';

interface SchoolDetailDrawerProps {
  school: LawSchool | null;
  candidateLsat: number;
  candidateGpa: number;
  annualFamilyContribution: number;
  isFavorite: boolean;
  customAnnualGrant?: number;
  applicationStatus: ApplicationStatus;
  outreachLogs: AdmissionsOutreachLog[];
  savedNote: string;
  onToggleFavorite: (schoolId: string) => void;
  onUpdateApplicationStatus: (
    schoolId: string,
    status: ApplicationStatus
  ) => void;
  onUpdateCustomGrant: (schoolId: string, amount: number | undefined) => void;
  onSaveNote: (schoolId: string, note: string) => void;
  onClose: () => void;
  onDraftOutreach: (school: LawSchool, templateId?: string) => void;
}

const APP_STATUS_OPTIONS: ApplicationStatus[] = [
  'Researching',
  'Preparing Essays',
  'Submitted',
  'Under Review',
  'Interview Invited',
  'Accepted',
  'Waitlisted',
  'Scholarship Negotiated',
  'Seat Deposit Paid',
  'Withdrawn',
];

export const SchoolDetailDrawer: React.FC<SchoolDetailDrawerProps> = ({
  school,
  candidateLsat,
  candidateGpa,
  annualFamilyContribution,
  isFavorite,
  customAnnualGrant,
  applicationStatus,
  outreachLogs,
  savedNote,
  onToggleFavorite,
  onUpdateApplicationStatus,
  onUpdateCustomGrant,
  onSaveNote,
  onClose,
  onDraftOutreach,
}) => {
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setNoteDraft(savedNote);
    setSavedBanner(false);
  }, [school, savedNote]);

  useEffect(() => {
    if (!school) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [school, onClose]);

  if (!school) return null;

  const schoolLogs = outreachLogs.filter((l) => l.schoolId === school.id);
  const chance = classifyAdmissionChance(candidateLsat, candidateGpa, school);
  const finEst = estimateScholarshipAndCOA(
    candidateLsat,
    candidateGpa,
    school,
    customAnnualGrant,
    annualFamilyContribution
  );

  const handleSaveNote = () => {
    onSaveNote(school.id, noteDraft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 bg-slate-900 px-6 py-5 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-blue-500/20 px-2 py-0.5 text-xs font-bold text-blue-200 border border-blue-400/30">
                #{school.usNewsRankApprox} &bull; {school.tier}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5" />
                {school.city}, {school.actualStateCode}
              </span>
              <span className="text-xs text-slate-400">&bull;</span>
              <span className="flex items-center gap-1 text-xs text-emerald-300">
                <Clock className="h-3.5 w-3.5" />
                {school.estimatedDriveHoursFromHome}h drive
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold">{school.schoolName}</h2>
            <p className="mt-0.5 text-xs text-slate-300">
              {school.isPublic ? 'Public Law School' : 'Private Law School'} &bull;{' '}
              1L Class Size: {school.admissions.classSize1L} &bull; Acceptance
              Rate: {school.admissions.acceptanceRate}%
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(school.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isFavorite
                  ? 'border-amber-400/50 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30'
                  : 'border-white/20 bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
              }`}
            >
              <Star
                className={`h-4 w-4 ${
                  isFavorite
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
              {isFavorite ? 'Favorited' : 'Favorite'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Application Status & Quick Links */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2028–2029 App Status:
              </span>
              <select
                value={applicationStatus}
                onChange={(e) =>
                  onUpdateApplicationStatus(
                    school.id,
                    e.target.value as ApplicationStatus
                  )
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#1E3A8A] focus:border-[#1E3A8A] focus:outline-none"
              >
                {APP_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs text-slate-500">
              Deadline: <strong>{school.admissions.applicationDeadlineRegular}</strong>{' '}
              (Fee: ${school.admissions.applicationFee})
            </div>
          </div>

          {/* Conditional Scholarship Warning or Guarantee Banner */}
          {school.financials.hasConditionalScholarships ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
              <div className="flex items-center gap-2 font-bold text-rose-950">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                ABA 509 Alert: Uses Conditional Scholarships
              </div>
              <p className="mt-1 leading-relaxed text-rose-800">
                This school attaches a curved 1L GPA or class-rank condition to
                some merit scholarships (approx.{' '}
                <strong>
                  {school.financials.conditionalEliminatedPercent || 15}%
                </strong>{' '}
                of entering recipients had their scholarships reduced or
                eliminated). In Spring 2029, use our Scholarship Reconsideration
                template to request that any condition be removed prior to
                depositing.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-bold text-emerald-950">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                100% Guaranteed (Non-Conditional) Merit Scholarships
              </div>
              <p className="mt-0.5 text-emerald-800">
                Merit awards at {school.schoolName} are guaranteed for all 3
                years so long as the student remains in good academic standing.
              </p>
            </div>
          )}

          {/* Strengths Summary */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              {IS_DEMO_MODE
                ? 'Program Strengths & Fit (Political Science → J.D.)'
                : 'Why It Fits Kate (Moravian Political Science → J.D.)'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-800">
              {school.strengthsSummary}
            </p>
          </div>

          {/* Quick Outreach & External Links */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onDraftOutreach(school, 'feeWaiver')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-900"
            >
              <Mail className="h-3.5 w-3.5" />
              Request Fee Waiver
            </button>
            <button
              type="button"
              onClick={() => onDraftOutreach(school, 'campusVisit')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A8A]/30 bg-white px-3 py-2 text-xs font-semibold text-[#1E3A8A] hover:bg-blue-50"
            >
              <Calendar className="h-3.5 w-3.5" />
              Schedule 1L Visit
            </button>
            <a
              href={school.lawSchoolUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Law School Website
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={school.aba509Url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ABA 509 Disclosures
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* ABA 509 Admissions Percentiles vs. Kate */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Scale className="h-4 w-4 text-slate-400" />
                ABA 509 Percentiles vs. {IS_DEMO_MODE ? 'Applicant' : 'Kate'} ({candidateLsat} /{' '}
                {candidateGpa.toFixed(2)})
              </h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                Classification: {chance}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                <div className="font-bold text-slate-700">
                  LSAT (25th / 50th / 75th)
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900">
                  {school.admissions.lsat25} &bull;{' '}
                  <span className="text-[#1E3A8A]">
                    {school.admissions.lsat50}
                  </span>{' '}
                  &bull; {school.admissions.lsat75}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {IS_DEMO_MODE ? "Applicant's" : "Kate's"} LSAT ({candidateLsat}) is{' '}
                  <strong>
                    {candidateLsat >= school.admissions.lsat75
                      ? 'at/above 75th percentile'
                      : candidateLsat >= school.admissions.lsat50
                      ? 'at/above 50th median'
                      : candidateLsat >= school.admissions.lsat25
                      ? 'between 25th and 50th'
                      : 'below 25th percentile'}
                  </strong>
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                <div className="font-bold text-slate-700">
                  UGPA (25th / 50th / 75th)
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900">
                  {school.admissions.gpa25.toFixed(2)} &bull;{' '}
                  <span className="text-[#1E3A8A]">
                    {school.admissions.gpa50.toFixed(2)}
                  </span>{' '}
                  &bull; {school.admissions.gpa75.toFixed(2)}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {IS_DEMO_MODE ? "Applicant's" : "Kate's"} GPA ({candidateGpa.toFixed(2)}) is{' '}
                  <strong>
                    {candidateGpa >= school.admissions.gpa75
                      ? 'at/above 75th percentile'
                      : candidateGpa >= school.admissions.gpa50
                      ? 'at/above 50th median'
                      : candidateGpa >= school.admissions.gpa25
                      ? 'between 25th and 50th'
                      : 'below 25th percentile'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Year Cost, Merit Scholarship & LRAP Profile */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <DollarSign className="h-4 w-4 text-slate-400" />
              Scholarship, 3-Year Net Cost &amp; LRAP Profile
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <div className="text-[11px] font-medium text-slate-500">
                  Annual Tuition
                </div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">
                  ${finEst.annualTuitionUsed.toLocaleString()}/yr
                </div>
                <div className="text-[10px] text-slate-400">
                  +${school.financials.estimatedLivingAndBooksAnnual.toLocaleString()}{' '}
                  living
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2.5 border border-emerald-100">
                <div className="text-[11px] font-semibold text-emerald-800">
                  Est. Merit Grant
                </div>
                <div className="mt-0.5 text-sm font-bold text-emerald-900">
                  ${finEst.estimatedAnnualGrant.toLocaleString()}/yr
                </div>
                <div className="text-[10px] text-emerald-700 truncate">
                  {finEst.tierLabel}
                </div>
              </div>
              <div className="rounded-lg bg-blue-50 p-2.5 border border-blue-100">
                <div className="text-[11px] font-semibold text-[#1E3A8A]">
                  3-Yr Total Net Cost
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1E3A8A]">
                  ${finEst.threeYearNetDebt.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-500">
                  After grant &amp; family aid
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
              <span className="font-medium text-slate-700">
                Override Annual Scholarship Offer ($/yr):
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step={1000}
                  min={0}
                  placeholder={String(finEst.estimatedAnnualGrant)}
                  value={
                    typeof customAnnualGrant === 'number'
                      ? customAnnualGrant
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateCustomGrant(
                      school.id,
                      val === '' ? undefined : Number(val)
                    );
                  }}
                  className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-900"
                />
                {typeof customAnnualGrant === 'number' && (
                  <button
                    type="button"
                    onClick={() => onUpdateCustomGrant(school.id, undefined)}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Auto
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-slate-600">
              <div>
                <strong>ABA 509 Grant Percentiles (25/50/75):</strong> $
                {school.financials.grant25thPercentile.toLocaleString()} / $
                {school.financials.grant50thPercentile.toLocaleString()} / $
                {school.financials.grant75thPercentile.toLocaleString()} (
                {school.financials.percentReceivingGrants}% receive aid;{' '}
                {school.financials.percentFullOrMoreTuition}% receive Full
                Tuition)
              </div>
              <div>
                <strong>Named Public Interest &amp; Merit Fellowships:</strong>{' '}
                {school.financials.namedScholarships}
              </div>
              <div>
                <strong>
                  Public Interest LRAP ({school.financials.lrapQualityScore}):
                </strong>{' '}
                {school.financials.lrapNotes}
              </div>
            </div>
          </div>

          {/* Career Outcomes & Clinics */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Award className="h-4 w-4 text-slate-400" />
              Employment Breakdown, Bar Passage &amp; Clinics
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
              <div className="rounded-lg bg-emerald-50 p-2.5 text-center border border-emerald-100">
                <div className="text-[10px] font-bold uppercase text-emerald-700">
                  Public Interest
                </div>
                <div className="mt-0.5 text-base font-extrabold text-emerald-900">
                  {school.outcomes.publicInterestPercent}%
                </div>
              </div>
              <div className="rounded-lg bg-teal-50 p-2.5 text-center border border-teal-100">
                <div className="text-[10px] font-bold uppercase text-teal-700">
                  Government
                </div>
                <div className="mt-0.5 text-base font-extrabold text-teal-900">
                  {school.outcomes.governmentPercent}%
                </div>
              </div>
              <div className="rounded-lg bg-blue-50 p-2.5 text-center border border-blue-100">
                <div className="text-[10px] font-bold uppercase text-blue-700">
                  BigLaw (501+)
                </div>
                <div className="mt-0.5 text-base font-extrabold text-blue-900">
                  {school.outcomes.bigLawPercent}%
                </div>
              </div>
              <div className="rounded-lg bg-indigo-50 p-2.5 text-center border border-indigo-100">
                <div className="text-[10px] font-bold uppercase text-indigo-700">
                  Fed Clerkship
                </div>
                <div className="mt-0.5 text-base font-extrabold text-indigo-900">
                  {school.outcomes.federalClerkshipPercent}%
                </div>
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-600">
              <div>
                <strong>Bar Passage:</strong>{' '}
                {school.outcomes.firstTimeBarPassRate}% First-Time &bull;{' '}
                <strong>{school.outcomes.twoYearUltimateBarPassRate}%</strong>{' '}
                2-Year Ultimate &bull; Top Bars:{' '}
                {school.outcomes.topBarJurisdictions.join(', ')}
              </div>
              <div className="mt-1">
                <strong>Median Starting Salaries:</strong> $
                {school.outcomes.medianPrivateSectorSalary.toLocaleString()}{' '}
                Private Sector &bull; $
                {school.outcomes.medianPublicInterestSalary.toLocaleString()}{' '}
                Public Interest / Gov
              </div>
            </div>

            <div className="mt-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Notable Clinics, Centers &amp; Policy Institutes
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {school.notableClinicsAndCenters.map((clinic, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                  >
                    {clinic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Personal Visit & Fit Notes */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {IS_DEMO_MODE
                  ? 'Campus Tour & Fit Notes'
                  : "Kate's Campus Tour & Fit Notes"}
              </h3>
              {savedBanner && (
                <span className="text-xs font-semibold text-emerald-600">
                  Saved!
                </span>
              )}
            </div>
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Add personal impressions from campus visits, 1L class observations, public interest clinics, or scholarship interviews..."
              className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveNote}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Save className="h-3.5 w-3.5" />
                Save Note
              </button>
            </div>
          </div>

          {/* Outreach History */}
          {schoolLogs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Admissions Outreach History ({schoolLogs.length})
              </h3>
              <div className="mt-2.5 space-y-2">
                {schoolLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{log.category}</span>
                      <span className="text-slate-500">{log.dateSent}</span>
                    </div>
                    <div className="mt-0.5 text-slate-700">{log.subjectLine}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
