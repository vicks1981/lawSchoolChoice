import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Send,
  UserCheck,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  AdmissionsOutreachLog,
  CandidateProfile,
} from '../types/applicant';
import { LawSchool } from '../types/lawSchool';
import { PRE_LAW_EMAIL_TEMPLATES } from '../data/emailTemplates';
import { IS_DEMO_MODE } from '../utils/demoMode';

export function getLocalIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface EmailTemplateModalProps {
  isOpen: boolean;
  initialSchool: LawSchool | null;
  initialTemplateId?: string;
  schools: LawSchool[];
  profile: CandidateProfile;
  onUpdateProfile: (profile: CandidateProfile) => void;
  onClose: () => void;
  onLogOutreach: (log: AdmissionsOutreachLog) => void;
}

export const EmailTemplateModal: React.FC<EmailTemplateModalProps> = ({
  isOpen,
  initialSchool,
  initialTemplateId,
  schools,
  profile,
  onUpdateProfile,
  onClose,
  onLogOutreach,
}) => {
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(
    initialSchool?.id || schools[0]?.id || ''
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    initialTemplateId || PRE_LAW_EMAIL_TEMPLATES[0].id
  );
  const [competingOfferText, setCompetingOfferText] = useState<string>(
    'including a $42,000/year unconditional merit scholarship from a peer regional program'
  );
  const [subjectLine, setSubjectLine] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [copied, setCopied] = useState(false);
  const [showProfileEditor, setShowProfileEditor] = useState(false);

  const selectedSchool =
    schools.find((s) => s.id === selectedSchoolId) || schools[0];
  const selectedTemplate =
    PRE_LAW_EMAIL_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
    PRE_LAW_EMAIL_TEMPLATES[0];

  useEffect(() => {
    if (initialSchool) {
      setSelectedSchoolId(initialSchool.id);
    }
    if (initialTemplateId) {
      setSelectedTemplateId(initialTemplateId);
    }
  }, [initialSchool, initialTemplateId, isOpen]);

  useEffect(() => {
    if (!selectedSchool || !selectedTemplate) return;
    setSubjectLine(selectedTemplate.buildSubject(selectedSchool, profile));
    setBodyText(
      selectedTemplate.buildBody(selectedSchool, profile, competingOfferText)
    );
  }, [selectedSchool, selectedTemplate, profile, competingOfferText]);

  if (!isOpen || !selectedSchool) return null;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(`Subject: ${subjectLine}\n\n${bodyText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveLog = (markSent: boolean) => {
    const newLog: AdmissionsOutreachLog = {
      id: `outreach-${Date.now()}`,
      schoolId: selectedSchool.id,
      schoolName: selectedSchool.schoolName,
      recipientName: `${selectedSchool.schoolName} Office of Admissions`,
      recipientEmail: selectedSchool.admissionsEmail,
      dateSent: getLocalIsoDate(),
      category: selectedTemplate.category,
      status: markSent ? 'Sent' : 'Drafted',
      subjectLine,
      bodyText,
    };
    onLogOutreach(newLog);
    onClose();
  };

  const mailtoHref = `mailto:${encodeURIComponent(
    selectedSchool.admissionsEmail
  )}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(
    bodyText
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {profile.candidateName} &bull; {profile.undergradSchool} (
                {profile.undergradMajor} &rsquo;29)
              </span>
            </div>
            <h3 className="mt-0.5 text-lg font-bold">
              Law School Admissions, Fee Waiver &amp; Scholarship Email Builder
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileEditor(!showProfileEditor)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <UserCheck className="h-3.5 w-3.5" />
              {showProfileEditor
                ? 'Hide Profile'
                : IS_DEMO_MODE
                ? 'Edit Demo Profile'
                : 'Edit Kate’s Profile'}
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

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {/* Collapsible Candidate Profile Editor */}
          {showProfileEditor && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                Candidate Profile (Auto-Fills All Email Templates)
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Candidate Name
                  </label>
                  <input
                    type="text"
                    value={profile.candidateName}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        candidateName: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Undergraduate University
                  </label>
                  <input
                    type="text"
                    value={profile.undergradSchool}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        undergradSchool: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Major
                  </label>
                  <input
                    type="text"
                    value={profile.undergradMajor}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        undergradMajor: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    LSAC Account #
                  </label>
                  <input
                    type="text"
                    value={profile.lsacAccountNumber}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        lsacAccountNumber: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Email
                  </label>
                  <input
                    type="text"
                    value={profile.candidateEmail}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        candidateEmail: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={profile.candidatePhone}
                    onChange={(e) =>
                      onUpdateProfile({
                        ...profile,
                        candidatePhone: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Target School & Template Selector */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Target Law School
              </label>
              <select
                value={selectedSchool.id}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.schoolName} ({s.actualStateCode}) — {s.admissionsEmail}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Email Template Type
              </label>
              <select
                value={selectedTemplate.id}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
              >
                {PRE_LAW_EMAIL_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            {selectedTemplate.description}
          </p>

          {selectedTemplate.id === 'scholarshipNegotiation' && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <label className="block text-xs font-bold text-amber-900">
                Competing Peer Scholarship Summary (inserted into paragraph 2):
              </label>
              <input
                type="text"
                value={competingOfferText}
                onChange={(e) => setCompetingOfferText(e.target.value)}
                className="mt-1 w-full rounded border border-amber-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>
          )}

          {/* Subject Line */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Subject Line (To: {selectedSchool.admissionsEmail})
            </label>
            <input
              type="text"
              value={subjectLine}
              onChange={(e) => setSubjectLine(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Body Text */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Message Body
            </label>
            <textarea
              rows={13}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Subject &amp; Body
                </>
              )}
            </button>
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Open in Mail App
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSaveLog(false)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSaveLog(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900"
            >
              <Send className="h-3.5 w-3.5" />
              Log as Sent
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
