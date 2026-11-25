import React from 'react';
import { LawSchool } from '../types/lawSchool';

export type RegionTierFilter =
  | 'ALL'
  | 'PA_NJ_DE'
  | 'MD_DC'
  | 'NY'
  | 'T14'
  | 'PUBLIC_INTEREST_LEADERS';

interface RegionTierTabsProps {
  schools: LawSchool[];
  selectedTab: RegionTierFilter;
  onSelectTab: (tab: RegionTierFilter) => void;
}

export function matchesRegionTierTab(
  school: LawSchool,
  tab: RegionTierFilter
): boolean {
  if (tab === 'ALL') return true;
  if (tab === 'PA_NJ_DE') {
    return ['PA', 'NJ', 'DE'].includes(school.actualStateCode);
  }
  if (tab === 'MD_DC') {
    return ['MD', 'DC'].includes(school.actualStateCode);
  }
  if (tab === 'NY') {
    return school.actualStateCode === 'NY';
  }
  if (tab === 'T14') {
    return school.tier === 'T14';
  }
  if (tab === 'PUBLIC_INTEREST_LEADERS') {
    return (
      school.outcomes.piPlusGovScore >= 30 ||
      school.financials.lrapQualityScore === 'Elite'
    );
  }
  return true;
}

export const RegionTierTabs: React.FC<RegionTierTabsProps> = ({
  schools,
  selectedTab,
  onSelectTab,
}) => {
  const tabs: { id: RegionTierFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'All Law Schools', count: schools.length },
    {
      id: 'PA_NJ_DE',
      label: 'PA • NJ • DE',
      count: schools.filter((s) => matchesRegionTierTab(s, 'PA_NJ_DE')).length,
    },
    {
      id: 'MD_DC',
      label: 'MD • Washington, D.C.',
      count: schools.filter((s) => matchesRegionTierTab(s, 'MD_DC')).length,
    },
    {
      id: 'NY',
      label: 'New York',
      count: schools.filter((s) => matchesRegionTierTab(s, 'NY')).length,
    },
    {
      id: 'T14',
      label: 'National T14',
      count: schools.filter((s) => matchesRegionTierTab(s, 'T14')).length,
    },
    {
      id: 'PUBLIC_INTEREST_LEADERS',
      label: 'Public Interest & LRAP Leaders',
      count: schools.filter((s) =>
        matchesRegionTierTab(s, 'PUBLIC_INTEREST_LEADERS')
      ).length,
    },
  ];

  return (
    <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
      {tabs.map((tab) => {
        const active = selectedTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              active
                ? 'bg-[#1E3A8A] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                active
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
