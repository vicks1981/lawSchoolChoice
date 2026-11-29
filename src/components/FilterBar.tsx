import React from 'react';
import {
  Search,
  MapPin,
  Target,
  DollarSign,
  RotateCcw,
  Clock,
  Star,
  ArrowUpDown,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';
import { AdmissionChance } from '../types/lawSchool';
import { IS_DEMO_MODE } from '../utils/demoMode';

export type SortField =
  | 'favorites'
  | 'rank'
  | 'lsat50'
  | 'netDebt3Yr'
  | 'piPlusGov'
  | 'blPlusFc'
  | 'driveTime'
  | 'schoolName';

export type CareerTrackFilter = 'ALL' | 'PI_GOV_30' | 'BL_FC_45' | 'ELITE_LRAP';

export interface FilterState {
  searchQuery: string;
  stateCode: string;
  admissionChance: 'ALL' | AdmissionChance;
  careerTrack: CareerTrackFilter;
  maxThreeYearNetDebt: number;
  withinFourHours: boolean;
  noConditionalScholarshipsOnly: boolean;
  favoritesOnly: boolean;
  sortBy: SortField;
  sortAsc: boolean;
}

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  resultCount: number;
  totalCount: number;
  favoritesCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  onReset,
  resultCount,
  totalCount,
  favoritesCount,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
        {/* Search Bar */}
        <div className="md:col-span-3">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Search className="h-3.5 w-3.5" />
            Search School, City, Clinic, or Scholarship
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) =>
                onChange({ ...filters, searchQuery: e.target.value })
              }
              placeholder="e.g., Villanova, Georgetown, Civil Rights, Toll..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
            />
          </div>
        </div>

        {/* State / Region Dropdown */}
        <div className="md:col-span-2">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <MapPin className="h-3.5 w-3.5" />
            State / Jurisdiction
          </label>
          <select
            value={filters.stateCode}
            onChange={(e) =>
              onChange({ ...filters, stateCode: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
          >
            <option value="ALL">All States (60 Schools)</option>
            <option value="PA">Pennsylvania (PA)</option>
            <option value="DC">Washington, D.C. (DC)</option>
            <option value="NY">New York (NY)</option>
            <option value="NJ">New Jersey (NJ)</option>
            <option value="MD">Maryland (MD)</option>
            <option value="DE">Delaware (DE)</option>
            <option value="VA">Virginia (VA)</option>
            <option value="MA">Massachusetts (MA)</option>
          </select>
        </div>

        {/* Kate's Admission Chance */}
        <div className="md:col-span-2">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Target className="h-3.5 w-3.5" />
            {IS_DEMO_MODE ? 'Admission Chance' : "Kate's Chance"}
          </label>
          <select
            value={filters.admissionChance}
            onChange={(e) =>
              onChange({
                ...filters,
                admissionChance: e.target.value as 'ALL' | AdmissionChance,
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
          >
            <option value="ALL">All Chance Tiers</option>
            <option value="Safety">Safety (&ge;75th Medians)</option>
            <option value="Target">Target (&ge;50th Medians)</option>
            <option value="Splitter">Splitter (LSAT &ge;50th)</option>
            <option value="Reverse Splitter">Reverse Splitter (GPA &ge;50th)</option>
            <option value="Reach">Reach (25th–50th)</option>
            <option value="High Reach">High Reach (&lt;25th)</option>
          </select>
        </div>

        {/* Career Focus Filter */}
        <div className="md:col-span-2">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Briefcase className="h-3.5 w-3.5" />
            Career Track Focus
          </label>
          <select
            value={filters.careerTrack}
            onChange={(e) =>
              onChange({
                ...filters,
                careerTrack: e.target.value as CareerTrackFilter,
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20"
          >
            <option value="ALL">All Career Tracks</option>
            <option value="PI_GOV_30">High Public Interest/Gov (&ge;30%)</option>
            <option value="BL_FC_45">High BigLaw + Clerkship (&ge;45%)</option>
            <option value="ELITE_LRAP">Elite 100% LRAP Forgiveness</option>
          </select>
        </div>

        {/* Max 3-Year Net COA / Debt Slider */}
        <div className="md:col-span-3">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5" />
              Max 3-Yr Est. Net Cost
            </span>
            <span className="font-bold text-[#1E3A8A]">
              ${filters.maxThreeYearNetDebt.toLocaleString()} (3 yrs)
            </span>
          </div>
          <input
            type="range"
            min={30000}
            max={330000}
            step={10000}
            value={filters.maxThreeYearNetDebt}
            onChange={(e) =>
              onChange({
                ...filters,
                maxThreeYearNetDebt: Number(e.target.value),
              })
            }
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#1E3A8A]"
          />
        </div>
      </div>

      {/* Bottom Filter Bar Row: Quick Toggles, Sort & Summary */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({ ...filters, favoritesOnly: !filters.favoritesOnly })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
              filters.favoritesOnly
                ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-sm ring-2 ring-amber-400/20'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                filters.favoritesOnly
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-slate-400'
              }`}
            />
            <span>Favorites Only</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                filters.favoritesOnly
                  ? 'bg-amber-200/70 text-amber-950'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {favoritesCount}
            </span>
          </button>

          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={filters.withinFourHours}
              onChange={(e) =>
                onChange({ ...filters, withinFourHours: e.target.checked })
              }
              className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
            />
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              &le; 4h Drive from Home
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={filters.noConditionalScholarshipsOnly}
              onChange={(e) =>
                onChange({
                  ...filters,
                  noConditionalScholarshipsOnly: e.target.checked,
                })
              }
              className="h-3.5 w-3.5 rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
            />
            <span className="flex items-center gap-1 whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Guaranteed (Non-Conditional) Aid Only
            </span>
          </label>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-medium text-slate-600">Sort:</span>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onChange({
                  ...filters,
                  sortBy: e.target.value as SortField,
                  sortAsc:
                    e.target.value === 'piPlusGov' ||
                    e.target.value === 'blPlusFc'
                      ? false
                      : true,
                })
              }
              className="bg-transparent font-semibold text-slate-800 focus:outline-none"
            >
              <option value="favorites">Favorites &amp; Rank</option>
              <option value="rank">US News Rank (#1 → #160)</option>
              <option value="netDebt3Yr">3-Yr Net Cost (Lowest First)</option>
              <option value="piPlusGov">Public Interest + Gov % (High → Low)</option>
              <option value="blPlusFc">BigLaw + Fed Clerkship % (High → Low)</option>
              <option value="lsat50">Median LSAT (Low → High)</option>
              <option value="driveTime">Drive Time (Closest First)</option>
              <option value="schoolName">School Name (A → Z)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onReset}
            title="Reset All Filters"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-slate-800">{resultCount}</strong> of{' '}
            <strong className="text-slate-800">{totalCount}</strong> law schools
          </span>
        </div>
      </div>
    </div>
  );
};
