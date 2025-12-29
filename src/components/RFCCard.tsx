import type { RFC } from '../types';

interface RFCCardProps {
  rfc: RFC;
  onClick: () => void;
}

export function RFCCard({ rfc, onClick }: RFCCardProps) {
  // Extract a brief summary from content (first paragraph after title)
  const summaryMatch = rfc.content.match(/## Summary\s+([\s\S]*?)(?=##|$)/);
  const summary = summaryMatch
    ? summaryMatch[1].replace(/\*\*Status:[^*]+\*\*/i, '').trim().slice(0, 150)
    : '';

  return (
    <button
      onClick={onClick}
      className="group relative w-full text-left p-6 rounded-xl bg-gradient-to-br from-slate/80 to-obsidian border border-ash/40 hover:border-azure/50 transition-all duration-300 hover:shadow-lg hover:shadow-azure/10 hover:-translate-y-1"
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-azure/5 to-violet/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className="font-display text-azure/80 text-xs font-medium tracking-wider">
            RFC-{rfc.rfcNumber.padStart(2, '0')}
          </span>
          <svg 
            className="w-4 h-4 text-mist group-hover:text-azure transition-colors duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </div>
        
        <h3 className="font-semibold text-snow group-hover:text-white transition-colors duration-200 mb-2 leading-snug">
          {rfc.title}
        </h3>
        
        {summary && (
          <p className="text-mist text-sm leading-relaxed line-clamp-2">
            {summary}...
          </p>
        )}
        
        <div className="mt-4 pt-4 border-t border-ash/30">
          <span className="text-xs text-mist font-display tracking-wide">
            {rfc.filename}
          </span>
        </div>
      </div>
    </button>
  );
}

