import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function MediaFrame({ src, alt, fallbackTitle, className = '' }: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-slate-100 text-[#64748B] p-8 ${className}`}
      >
        <Building2 className="h-8 w-8 text-[#0F766E]" aria-hidden="true" />
        <p className="text-sm font-medium text-[#1E293B]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
