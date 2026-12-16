import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  filterArchitectureModules,
  PHASE_1_MODULES,
  type ArchitectureLayer,
} from '../data/phase1Blueprint';

const LAYER_TABS: readonly ArchitectureLayer[] = [
  'All',
  'Backend',
  'Frontend',
  'Configuration',
] as const;

export function ArchitecturePage() {
  const [selectedLayer, setSelectedLayer] = useState<ArchitectureLayer>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredModules = useMemo(
    () => filterArchitectureModules(PHASE_1_MODULES, selectedLayer, searchQuery),
    [selectedLayer, searchQuery]
  );

  const resetFilters = () => {
    setSelectedLayer('All');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#0F766E]">Phase 1 Engineering Blueprint</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
          Modular MERN Project Architecture
        </h1>
        <p className="mt-3 text-base text-[#64748B]">
          Backend controllers, routes, security middleware, and validators are isolated cleanly
          from React pages, contexts, and Axios service modules so each upcoming phase drops in
          without coupling.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 border-y border-[#E2E8F0] py-4 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filter project files by architecture layer"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {LAYER_TABS.map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => setSelectedLayer(layer)}
              aria-pressed={selectedLayer === layer}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                selectedLayer === layer
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {layer}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor="architecture-search" className="sr-only">
            Search architecture files
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            id="architecture-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search path or responsibility..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#64748B] tabular-nums">
        Showing {filteredModules.length} of {PHASE_1_MODULES.length} modules
      </p>

      {filteredModules.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-[#1E293B]">
            No architecture entries match your query
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            Clear your search or switch back to all layers.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th scope="col" className="px-5 py-3.5">Path</th>
                <th scope="col" className="px-5 py-3.5">Layer</th>
                <th scope="col" className="px-5 py-3.5">Responsibility</th>
                <th scope="col" className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredModules.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#1E293B] whitespace-nowrap">
                    {entry.path}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-[#64748B] whitespace-nowrap">
                    {entry.layer}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[#64748B]">
                    {entry.responsibility}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        entry.state === 'Initialized' ? 'text-[#0F766E]' : 'text-[#64748B]'
                      }
                    >
                      {entry.state} · {entry.phase}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
