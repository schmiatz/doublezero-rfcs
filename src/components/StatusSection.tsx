import type { ReactNode } from 'react';

interface StatusSectionProps {
  status: string;
  children: ReactNode;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; glow: string }> = {
  Active: { bg: 'bg-jade/10', text: 'text-jade', glow: 'shadow-jade/20' },
  Draft: { bg: 'bg-amber/10', text: 'text-amber', glow: 'shadow-amber/20' },
  Proposed: { bg: 'bg-azure/10', text: 'text-azure', glow: 'shadow-azure/20' },
  Accepted: { bg: 'bg-violet/10', text: 'text-violet', glow: 'shadow-violet/20' },
  Implemented: { bg: 'bg-jade/10', text: 'text-jade', glow: 'shadow-jade/20' },
  Deprecated: { bg: 'bg-mist/10', text: 'text-mist', glow: 'shadow-mist/20' },
  Unknown: { bg: 'bg-ash/20', text: 'text-mist', glow: 'shadow-mist/10' },
};

export function StatusSection({ status, children }: StatusSectionProps) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.Unknown;

  return (
    <section className="relative">
      <div className="flex items-center gap-4 mb-6">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${colors.bg} border border-current/20 shadow-lg ${colors.glow}`}>
          <div className={`w-2 h-2 rounded-full ${colors.text} bg-current animate-pulse`}></div>
          <span className={`font-display font-semibold tracking-wide text-sm uppercase ${colors.text}`}>
            {status}
          </span>
        </div>
        <div className="flex-1 h-px bg-gradient-to-r from-ash/50 to-transparent"></div>
      </div>
      {children}
    </section>
  );
}

