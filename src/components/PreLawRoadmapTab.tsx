import React, { useState, useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Mail,
  Plus,
  Trash2,
  Eye,
  Copy,
  Check,
  Filter,
  Download,
} from 'lucide-react';
import {
  AdmissionsOutreachLog,
  MilestoneCategory,
  MilestoneStatus,
  OutreachStatus,
  PreLawMilestone,
  RoadmapPhase,
} from '../types/applicant';
import { IS_DEMO_MODE } from '../utils/demoMode';

interface PreLawRoadmapTabProps {
  milestones: PreLawMilestone[];
  outreachLogs: AdmissionsOutreachLog[];
  prepBudgetCeiling: number;
  onUpdatePrepBudgetCeiling: (amount: number) => void;
  onUpdateMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus
  ) => void;
  onAddMilestone: (milestone: PreLawMilestone) => void;
  onDeleteMilestone: (milestoneId: string) => void;
  onUpdateOutreachStatus: (logId: string, status: OutreachStatus) => void;
  onDeleteOutreachLog: (logId: string) => void;
  onOpenNewEmailModal: () => void;
}

const PHASE_FILTERS: ('ALL' | RoadmapPhase)[] = [
  'ALL',
  'Sophomore Year (2026–2027)',
  'Junior Year (2027–2028)',
  'Rising Senior Summer (Summer 2028)',
  'Senior Application Cycle (2028–2029)',
];

const milestoneStatusStyles: Record<MilestoneStatus, string> = {
  Planned: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-amber-100 text-amber-900 border-amber-300',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Skipped: 'bg-slate-100 text-slate-400 border-slate-200',
};

const outreachStatusStyles: Record<OutreachStatus, string> = {
  Drafted: 'bg-slate-100 text-slate-700 border-slate-300',
  Sent: 'bg-blue-100 text-blue-800 border-blue-300',
  'Admissions Replied': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'Fee Waiver Granted': 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Scholarship Increased': 'bg-amber-100 text-amber-900 border-amber-300',
  Archived: 'bg-slate-50 text-slate-400 border-slate-200',
};

export const PreLawRoadmapTab: React.FC<PreLawRoadmapTabProps> = ({
  milestones,
  outreachLogs,
  prepBudgetCeiling,
  onUpdatePrepBudgetCeiling,
  onUpdateMilestoneStatus,
  onAddMilestone,
  onDeleteMilestone,
  onUpdateOutreachStatus,
  onDeleteOutreachLog,
  onOpenNewEmailModal,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<'ALL' | RoadmapPhase>(
    'ALL'
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [phase, setPhase] = useState<RoadmapPhase>(
    'Junior Year (2027–2028)'
  );
  const [category, setCategory] =
    useState<MilestoneCategory>('LSAT Prep & Testing');
  const [targetDate, setTargetDate] = useState('2028-04-15');
  const [cost, setCost] = useState(0);
  const [notes, setNotes] = useState('');

  const [selectedLog, setSelectedLog] = useState<AdmissionsOutreachLog | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) =>
      selectedPhase === 'ALL' ? true : m.phase === selectedPhase
    );
  }, [milestones, selectedPhase]);

  const completedCount = milestones.filter(
    (m) => m.status === 'Completed'
  ).length;

  const totalPlannedCost = milestones
    .filter((m) => m.status !== 'Skipped')
    .reduce((sum, m) => sum + m.cost, 0);

  const budgetPercent =
    prepBudgetCeiling > 0
      ? Math.min(100, Math.round((totalPlannedCost / prepBudgetCeiling) * 100))
      : 0;

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newItem: PreLawMilestone = {
      id: `ms-custom-${Date.now()}`,
      phase,
      category,
      title: title.trim(),
      targetDate,
      status: 'Planned',
      cost: Number(cost) || 0,
      notes: notes.trim() || undefined,
    };
    onAddMilestone(newItem);
    setTitle('');
    setNotes('');
    setCost(0);
    setShowAddForm(false);
  };

  const handleCopyLog = (log: AdmissionsOutreachLog) => {
    navigator.clipboard.writeText(
      `Subject: ${log.subjectLine}\n\n${log.bodyText}`
    );
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportLogsCsv = () => {
    const headers = [
      'Date',
      'Law School',
      'Recipient',
      'Email',
      'Category',
      'Status',
      'Subject Line',
    ];
    const rows = outreachLogs.map((l) => [
      l.dateSent,
      `"${l.schoolName.replace(/"/g, '""')}"`,
      `"${l.recipientName.replace(/"/g, '""')}"`,
      l.recipientEmail,
      l.category,
      l.status,
      `"${l.subjectLine.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = IS_DEMO_MODE
      ? 'demo-2029-law-outreach-logs.csv'
      : 'kate-vickers-2029-law-outreach-logs.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Timeline Strategy Banner */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {IS_DEMO_MODE
                ? '2026–2029 Pre-Law Roadmap & Rolling Admissions Timeline'
                : "Kate's 2026–2029 Moravian Pre-Law Roadmap & Rolling Admissions Timeline"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 max-w-3xl">
              Law school applications for Fall 2029 (Class of 2032 J.D.) open on{' '}
              <strong>September 1, 2028</strong> (the start of{' '}
              {IS_DEMO_MODE
                ? 'senior year'
                : "Kate's senior year at Moravian University"}
              ). Taking the official LSAT in{' '}
              <strong>Spring or Summer 2028</strong> allows{' '}
              {IS_DEMO_MODE ? 'applying' : 'her to apply'} in{' '}
              <strong>September/October 2028</strong> when rolling admission
              seats and full-tuition merit scholarship budgets are at 100%.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-blue-300 bg-white px-4 py-2.5 text-center shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
              Roadmap Progress
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {completedCount} of {milestones.length} Milestones
            </div>
          </div>
        </div>
      </div>

      {/* LSAT / CAS Application Budget Widget & Add Milestone Button */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <DollarSign className="h-4 w-4 text-[#1E3A8A]" />
                LSAT Prep, LSAC CAS &amp; Application Budget Tracker
              </h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  ${totalPlannedCost.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500">
                  estimated across active milestones vs.{' '}
                  <strong>${prepBudgetCeiling.toLocaleString()}</strong> budget
                  ceiling
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600">
                Pre-Law Budget ($):
              </label>
              <input
                type="number"
                step={100}
                min={0}
                value={prepBudgetCeiling}
                onChange={(e) =>
                  onUpdatePrepBudgetCeiling(Number(e.target.value) || 0)
                }
                className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all ${
                totalPlannedCost > prepBudgetCeiling
                  ? 'bg-rose-600'
                  : 'bg-[#1E3A8A]'
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Add Custom Campus Tour, LSAT Date, or Essay Deadline
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Add custom pre-law milestones, campus visits, or scholarship
              interviews to {IS_DEMO_MODE ? 'the' : "Kate's"} roadmap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition-colors"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? 'Cancel New Milestone' : 'Add Pre-Law Milestone'}
          </button>
        </div>
      </div>

      {/* Add Custom Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateMilestone}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h4 className="text-sm font-bold text-slate-900">
            Add Custom Pre-Law Milestone or Campus Tour
          </h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Milestone Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Villanova Law 1L Class Observation"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Phase
              </label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as RoadmapPhase)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Sophomore Year (2026–2027)">
                  Sophomore Year (2026–2027)
                </option>
                <option value="Junior Year (2027–2028)">
                  Junior Year (2027–2028)
                </option>
                <option value="Rising Senior Summer (Summer 2028)">
                  Rising Senior Summer (Summer 2028)
                </option>
                <option value="Senior Application Cycle (2028–2029)">
                  Senior Application Cycle (2028–2029)
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as MilestoneCategory)
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Academics & LORs">Academics &amp; LORs</option>
                <option value="LSAT Prep & Testing">
                  LSAT Prep &amp; Testing
                </option>
                <option value="Essays & LSAC CAS">Essays &amp; LSAC CAS</option>
                <option value="Tours & Law Forums">
                  Tours &amp; Law Forums
                </option>
                <option value="Applications & Aid">
                  Applications &amp; Aid
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Target Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Estimated Cost ($ USD)
              </label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key details or contacts..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* Phase Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Phase:
          </span>
          {PHASE_FILTERS.map((ph) => (
            <button
              key={ph}
              type="button"
              onClick={() => setSelectedPhase(ph)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedPhase === ph
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {ph === 'ALL' ? `All Phases (${milestones.length})` : ph}
            </button>
          ))}
        </div>
      </div>

      {/* Milestones Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredMilestones.map((ms) => {
          const isCustom = ms.id.startsWith('ms-custom-');
          return (
            <div
              key={ms.id}
              className={`flex flex-col justify-between rounded-xl border p-5 shadow-sm transition-shadow ${
                ms.status === 'Completed'
                  ? 'border-emerald-200 bg-emerald-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {ms.phase}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                        {ms.category}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold text-slate-900">
                      {ms.title}
                    </h4>
                  </div>
                  <div className="text-right shrink-0">
                    {ms.cost > 0 && (
                      <div className="text-sm font-extrabold text-slate-900">
                        ${ms.cost}
                      </div>
                    )}
                    <span
                      className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        milestoneStatusStyles[ms.status]
                      }`}
                    >
                      {ms.status}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Target: {ms.targetDate}</span>
                </div>

                {ms.notes && (
                  <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-600">
                    {ms.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-500">
                    Status:
                  </label>
                  <select
                    value={ms.status}
                    onChange={(e) =>
                      onUpdateMilestoneStatus(
                        ms.id,
                        e.target.value as MilestoneStatus
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Skipped">Skipped</option>
                  </select>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteMilestone(ms.id)}
                      className="rounded-lg border border-slate-200 p-1 text-rose-600 hover:bg-rose-50"
                      title="Delete Custom Milestone"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {ms.externalUrl && (
                  <a
                    href={ms.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                  >
                    Official Portal
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Admissions Outreach, Fee Waiver & Scholarship Reconsideration Log */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Admissions Outreach, Fee Waiver &amp; Scholarship Reconsideration
              Log ({outreachLogs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Track fee waiver requests, 1L class observation visits, public
              interest fellowship inquiries, and Spring 2029 scholarship
              reconsideration letters.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {outreachLogs.length > 0 && (
              <button
                type="button"
                onClick={handleExportLogsCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewEmailModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900"
            >
              <Mail className="h-4 w-4" />
              Draft Admissions / Fee Waiver Email
            </button>
          </div>
        </div>

        {outreachLogs.length === 0 ? (
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-6 text-center text-xs text-slate-500">
            No admissions emails logged yet. Click &ldquo;Email&rdquo; on any
            law school to generate a Fee Waiver, Campus Visit, or Scholarship
            Reconsideration email.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Law School</th>
                  <th className="px-4 py-3">Category &amp; Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {outreachLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-600">
                      {log.dateSent}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {log.schoolName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {log.recipientEmail}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {log.category}
                      </span>
                      <div className="mt-1 text-xs font-medium text-slate-800 max-w-md truncate">
                        {log.subjectLine}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        value={log.status}
                        onChange={(e) =>
                          onUpdateOutreachStatus(
                            log.id,
                            e.target.value as OutreachStatus
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                          outreachStatusStyles[log.status]
                        }`}
                      >
                        <option value="Drafted">Drafted</option>
                        <option value="Sent">Sent</option>
                        <option value="Admissions Replied">
                          Admissions Replied
                        </option>
                        <option value="Fee Waiver Granted">
                          Fee Waiver Granted
                        </option>
                        <option value="Scholarship Increased">
                          Scholarship Increased
                        </option>
                        <option value="Archived">Archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          title="Preview Message"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLog(log)}
                          title="Copy Subject & Body"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          {copiedId === log.id ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOutreachLog(log.id)}
                          title="Delete Entry"
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Email Preview Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {selectedLog.schoolName}
                </h4>
                <p className="text-xs text-slate-500">
                  {selectedLog.dateSent} &bull; {selectedLog.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <div className="mt-4">
              <div className="text-xs font-bold uppercase text-slate-400">
                Subject
              </div>
              <div className="mt-1 rounded-lg bg-slate-50 p-2.5 text-sm font-semibold text-slate-900">
                {selectedLog.subjectLine}
              </div>
              <div className="mt-3 text-xs font-bold uppercase text-slate-400">
                Body
              </div>
              <pre className="mt-1 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-800">
                {selectedLog.bodyText}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
