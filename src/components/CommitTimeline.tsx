import { useState, useEffect } from 'react';

interface Commit {
  sha: string;
  message: string;
  date: string;
  author: string;
  authorAvatar: string;
}

interface CommitDiff {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
}

interface CommitTimelineProps {
  filename: string;
}

export function CommitTimeline({ filename }: CommitTimelineProps) {
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCommit, setSelectedCommit] = useState<string | null>(null);
  const [commitDiff, setCommitDiff] = useState<CommitDiff | null>(null);
  const [loadingDiff, setLoadingDiff] = useState(false);

  useEffect(() => {
    async function fetchCommits() {
      try {
        const response = await fetch(
          `https://api.github.com/repos/malbeclabs/doublezero/commits?path=rfcs/${filename}&per_page=20`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch commits');
        }
        const data = await response.json();
        const parsedCommits: Commit[] = data.map((item: any) => ({
          sha: item.sha,
          message: item.commit.message.split('\n')[0], // First line only
          date: item.commit.author.date,
          author: item.commit.author.name,
          authorAvatar: item.author?.avatar_url || '',
        }));
        setCommits(parsedCommits);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch commits');
      } finally {
        setLoading(false);
      }
    }

    fetchCommits();
  }, [filename]);

  async function fetchCommitDiff(sha: string) {
    if (selectedCommit === sha) {
      setSelectedCommit(null);
      setCommitDiff(null);
      return;
    }

    setSelectedCommit(sha);
    setLoadingDiff(true);
    setCommitDiff(null);

    try {
      const response = await fetch(
        `https://api.github.com/repos/malbeclabs/doublezero/commits/${sha}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch commit details');
      }
      const data = await response.json();
      const file = data.files?.find((f: any) => f.filename === `rfcs/${filename}`);
      if (file) {
        setCommitDiff({
          filename: file.filename,
          status: file.status,
          additions: file.additions,
          deletions: file.deletions,
          patch: file.patch,
        });
      }
    } catch (err) {
      console.error('Failed to fetch diff:', err);
    } finally {
      setLoadingDiff(false);
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function formatTime(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-mist text-sm animate-pulse">Loading commit history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-mist text-sm">{error}</p>
      </div>
    );
  }

  if (commits.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-mist text-sm">No commits found</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-azure/50 via-ash/50 to-transparent"></div>

      <div className="space-y-1">
        {commits.map((commit) => (
          <div key={commit.sha} className="relative">
            {/* Timeline dot */}
            <div className={`absolute left-0 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all duration-200 ${
              selectedCommit === commit.sha 
                ? 'bg-azure scale-110' 
                : 'bg-slate border-2 border-ash hover:border-azure/50'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                selectedCommit === commit.sha ? 'bg-white' : 'bg-mist'
              }`}></div>
            </div>

            {/* Commit content */}
            <div className="ml-10">
              <button
                onClick={() => fetchCommitDiff(commit.sha)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 group ${
                  selectedCommit === commit.sha
                    ? 'bg-azure/10 border border-azure/30'
                    : 'hover:bg-slate/50 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate transition-colors ${
                      selectedCommit === commit.sha ? 'text-snow' : 'text-cloud group-hover:text-snow'
                    }`}>
                      {commit.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {commit.authorAvatar && (
                        <img
                          src={commit.authorAvatar}
                          alt={commit.author}
                          className="w-4 h-4 rounded-full"
                        />
                      )}
                      <span className="text-xs text-mist">{commit.author}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-mist">{formatDate(commit.date)}</p>
                    <p className="text-xs text-ash">{formatTime(commit.date)}</p>
                  </div>
                </div>

                {/* Expand indicator */}
                <div className="flex items-center gap-1 mt-2">
                  <svg
                    className={`w-3 h-3 text-mist transition-transform duration-200 ${
                      selectedCommit === commit.sha ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span className="text-xs text-mist">
                    {selectedCommit === commit.sha ? 'Hide changes' : 'View changes'}
                  </span>
                </div>
              </button>

              {/* Diff panel */}
              {selectedCommit === commit.sha && (
                <div className="mt-2 ml-3 border-l-2 border-azure/30 pl-4 pb-4">
                  {loadingDiff ? (
                    <div className="py-4 text-sm text-mist animate-pulse">Loading changes...</div>
                  ) : commitDiff ? (
                    <div className="space-y-3">
                      {/* Stats */}
                      <div className="flex items-center gap-4 text-xs">
                        <span className="flex items-center gap-1 text-jade">
                          <span>+{commitDiff.additions}</span>
                          <span className="text-mist">additions</span>
                        </span>
                        <span className="flex items-center gap-1 text-rose">
                          <span>-{commitDiff.deletions}</span>
                          <span className="text-mist">deletions</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate text-mist capitalize">
                          {commitDiff.status}
                        </span>
                      </div>

                      {/* Patch */}
                      {commitDiff.patch && (
                        <div className="rounded-lg bg-void border border-ash/30 overflow-hidden">
                          <div className="px-3 py-2 bg-slate/50 border-b border-ash/30">
                            <span className="text-xs font-display text-mist">Diff</span>
                          </div>
                          <pre className="p-3 text-xs font-display overflow-x-auto max-h-64 overflow-y-auto">
                            {commitDiff.patch.split('\n').map((line, i) => (
                              <div
                                key={i}
                                className={`${
                                  line.startsWith('+') && !line.startsWith('+++')
                                    ? 'bg-jade/10 text-jade'
                                    : line.startsWith('-') && !line.startsWith('---')
                                    ? 'bg-rose/10 text-rose'
                                    : line.startsWith('@@')
                                    ? 'text-azure'
                                    : 'text-cloud'
                                }`}
                              >
                                {line}
                              </div>
                            ))}
                          </pre>
                        </div>
                      )}

                      {/* Link to GitHub */}
                      <a
                        href={`https://github.com/malbeclabs/doublezero/commit/${commit.sha}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-azure hover:underline"
                      >
                        <span>View on GitHub</span>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </div>
                  ) : (
                    <div className="py-4 text-sm text-mist">No changes found for this file</div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

