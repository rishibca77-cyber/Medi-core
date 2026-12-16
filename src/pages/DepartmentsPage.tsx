import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  filterDepartments,
  HOSPITAL_DEPARTMENTS,
  type DepartmentCategory,
} from '../data/departmentsData';
import { useAuth } from '../context/AuthContext';

const CATEGORIES: readonly DepartmentCategory[] = [
  'All',
  'Clinical Care',
  'Diagnostics',
  'Support Services',
] as const;

export function DepartmentsPage() {
  const [selectedCategory, setSelectedCategory] = useState<DepartmentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated } = useAuth();

  const filteredDepartments = useMemo(
    () => filterDepartments(HOSPITAL_DEPARTMENTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const handleReset = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#0F766E]">Hospital Directory</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
          Clinical Departments &amp; Support Units
        </h1>
        <p className="mt-3 text-base text-[#64748B]">
          Explore the clinical specialties, diagnostic units, and operational departments that
          MediCore coordinates across inpatient and outpatient workflows.
        </p>
      </div>

      {/* Filter bar */}
      <div className="mt-8 flex flex-col gap-4 border-y border-[#E2E8F0] py-4 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filter departments by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <label htmlFor="department-search" className="sr-only">
            Search departments
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            id="department-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search department or code..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#64748B] tabular-nums">
        Showing {filteredDepartments.length} of {HOSPITAL_DEPARTMENTS.length} departments
      </p>

      {filteredDepartments.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-[#1E293B]">
            No matching departments found
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            Try a different keyword or reset the category filter.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDepartments.map((dept) => (
            <article
              key={dept.id}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-mono font-medium text-[#0F766E]">{dept.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dept.category}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#1E293B]">
                  {dept.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{dept.summary}</p>
              </div>

              <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                <p className="font-medium text-[#1E293B]">{dept.leadRole}</p>
                <p className="mt-0.5 tabular-nums">{dept.operatingHours}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1E293B]">
            Ready to access patient or clinical workflows?
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Sign in with your MediCore account or create a test profile to explore authenticated
            session access.
          </p>
        </div>
        <Link
          to={isAuthenticated ? '/account' : '/login'}
          className="rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] whitespace-nowrap shrink-0"
        >
          {isAuthenticated ? 'Go to My Account' : 'Log In'}
        </Link>
      </div>
    </div>
  );
}
