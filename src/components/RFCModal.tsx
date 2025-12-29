import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { RFC } from '../types';
import { CommitTimeline } from './CommitTimeline';

interface RFCModalProps {
  rfc: RFC;
  onClose: () => void;
}

export function RFCModal({ rfc, onClose }: RFCModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [showTimeline, setShowTimeline] = useState(true);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 bg-void/80 backdrop-blur-md overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-7xl my-8 bg-gradient-to-br from-obsidian to-slate rounded-2xl border border-ash/50 shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 sm:p-6 border-b border-ash/30 bg-obsidian/95 backdrop-blur-sm rounded-t-2xl">
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 rounded-md bg-azure/10 text-azure font-display text-sm font-medium">
              RFC-{rfc.rfcNumber.padStart(2, '0')}
            </span>
            <h2 className="text-lg sm:text-xl font-semibold text-snow truncate max-w-sm sm:max-w-md lg:max-w-xl">
              {rfc.title}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Toggle timeline button */}
            <button
              onClick={() => setShowTimeline(!showTimeline)}
              className={`hidden lg:flex items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-200 text-sm font-medium ${
                showTimeline 
                  ? 'bg-azure/10 text-azure' 
                  : 'hover:bg-ash/50 text-mist hover:text-snow'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>History</span>
            </button>
            
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-ash/50 transition-colors duration-200 text-mist hover:text-snow"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Main content area with optional sidebar */}
        <div className="flex">
          {/* Document content */}
          <div className={`flex-1 min-w-0 ${showTimeline ? 'lg:border-r lg:border-ash/30' : ''}`}>
            <div className="p-6 sm:p-8">
              <article className="prose prose-invert prose-lg max-w-none 
                prose-headings:font-display prose-headings:text-snow prose-headings:font-semibold
                prose-h1:text-3xl prose-h1:mb-6 prose-h1:border-b prose-h1:border-ash/30 prose-h1:pb-4
                prose-h2:text-xl prose-h2:text-cloud prose-h2:mt-10 prose-h2:mb-4
                prose-h3:text-lg prose-h3:text-cloud
                prose-p:text-cloud prose-p:leading-relaxed
                prose-a:text-azure prose-a:no-underline hover:prose-a:underline
                prose-strong:text-snow prose-strong:font-semibold
                prose-code:text-amber prose-code:bg-slate prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-display prose-code:text-sm prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-slate prose-pre:border prose-pre:border-ash/30 prose-pre:rounded-xl
                prose-ul:text-cloud prose-ol:text-cloud
                prose-li:marker:text-azure
                prose-blockquote:border-azure prose-blockquote:bg-azure/5 prose-blockquote:rounded-r-lg prose-blockquote:py-1
                prose-hr:border-ash/30
                prose-table:border prose-table:border-ash/30
                prose-th:bg-slate prose-th:px-4 prose-th:py-2 prose-th:text-snow prose-th:font-display
                prose-td:px-4 prose-td:py-2 prose-td:border-t prose-td:border-ash/30
              ">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {rfc.content}
                </ReactMarkdown>
              </article>
            </div>
          </div>

          {/* Commit timeline sidebar */}
          {showTimeline && (
            <div className="hidden lg:block w-96 shrink-0">
              <div className="sticky top-20 p-6 max-h-[calc(100vh-12rem)] overflow-y-auto">
                <div className="flex items-center gap-2 mb-6">
                  <svg className="w-5 h-5 text-azure" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-display font-semibold text-snow">Commit History</h3>
                </div>
                <CommitTimeline filename={rfc.filename} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-between p-4 border-t border-ash/30 bg-obsidian/95 backdrop-blur-sm rounded-b-2xl">
          <span className="text-sm text-mist font-display">{rfc.filename}</span>
          <a
            href={`https://github.com/malbeclabs/doublezero/blob/main/rfcs/${rfc.filename}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-azure/10 hover:bg-azure/20 text-azure transition-colors duration-200 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg>
            View on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
