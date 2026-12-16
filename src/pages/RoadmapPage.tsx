import { MEDICORE_ROADMAP } from '../data/phase1Blueprint';

export function RoadmapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#0F766E]">Phased Engineering Plan</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
          13-Phase MediCore Development Roadmap
        </h1>
        <p className="mt-3 text-base text-[#64748B]">
          MediCore is developed phase by phase so every layer—from database schemas and RBAC
          security to all five role-based hospital portals—is tested before moving forward.
        </p>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
              <th scope="col" className="px-5 py-3.5">Phase</th>
              <th scope="col" className="px-5 py-3.5">Milestone</th>
              <th scope="col" className="px-5 py-3.5">Layer</th>
              <th scope="col" className="px-5 py-3.5">Key Deliverables</th>
              <th scope="col" className="px-5 py-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {MEDICORE_ROADMAP.map((item) => (
              <tr key={item.phase} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-4 font-mono text-xs font-semibold text-[#1E293B] tabular-nums whitespace-nowrap">
                  Phase {String(item.phase).padStart(2, '0')}
                </td>
                <td className="px-5 py-4 font-medium text-[#1E293B] whitespace-nowrap">
                  {item.title}
                </td>
                <td className="px-5 py-4 text-xs text-[#64748B] whitespace-nowrap">
                  {item.layer}
                </td>
                <td className="px-5 py-4 text-sm text-[#64748B]">
                  {item.deliverables}
                </td>
                <td className="px-5 py-4 text-right text-xs font-semibold whitespace-nowrap">
                  <span
                    className={
                      item.status === 'Completed'
                        ? 'text-[#0F766E]'
                        : item.status === 'Up Next'
                          ? 'text-[#0EA5E9]'
                          : 'text-[#64748B]'
                    }
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
