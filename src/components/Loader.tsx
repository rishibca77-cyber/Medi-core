interface LoaderProps {
  label?: string;
  compact?: boolean;
}

export function Loader({ label = 'Loading...', compact = false }: LoaderProps) {
  if (compact) {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-sm text-[#64748B]"
      >
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#0F766E]"
        />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-3 py-6"
    >
      <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
      <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
      <div className="h-10 w-full animate-pulse rounded bg-slate-100" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
