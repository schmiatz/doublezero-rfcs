import { useState, useEffect } from 'react';
import type { RFC, RFCsByStatus } from './types';
import { RFCCard } from './components/RFCCard';
import { RFCModal } from './components/RFCModal';
import { StatusSection } from './components/StatusSection';
import { Header } from './components/Header';
import { LoadingState } from './components/LoadingState';

const RFC_FILES = [
  'rfc1-change-management.md',
  'rfc4-telemetry-for-contributor-rewards.md',
  'rfc5-rewards-division.md',
  'rfc6-metro-routing-policy.md',
  'rfc7-client-route-liveness.md',
  'rfc8-contributor-incident-maintenance-logging.md',
  'rfc9-link-draining.md',
  'rfc10-version-compatibility-windows.md',
];

const BASE_URL = 'https://raw.githubusercontent.com/malbeclabs/doublezero/main/rfcs/';

function parseRFC(filename: string, content: string): RFC {
  // Extract title from first heading (# Title)
  const titleMatch = content.match(/^#\s+(.+)$/m);
  let title = titleMatch ? titleMatch[1] : '';
  
  // Clean up markdown formatting from title (remove ** bold **)
  title = title.replace(/\*\*/g, '').trim();
  
  // If title is generic like "Summary" or empty, derive from filename
  const genericTitles = ['summary', 'introduction', 'overview', ''];
  if (genericTitles.includes(title.toLowerCase())) {
    // Convert filename like "rfc5-rewards-division.md" to "Rewards Division"
    title = filename
      .replace('.md', '')
      .replace(/^rfc\d+-/, '')
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Extract status - looking for **Status: X** pattern
  const statusMatch = content.match(/\*\*Status:\s*([^*]+)\*\*/i);
  const status = statusMatch ? statusMatch[1].trim() : 'Unknown';

  // Extract RFC number from filename
  const rfcNumberMatch = filename.match(/rfc(\d+)/);
  const rfcNumber = rfcNumberMatch ? rfcNumberMatch[1] : '0';

  return {
    filename,
    title,
    status,
    content,
    rfcNumber,
  };
}

function groupRFCsByStatus(rfcs: RFC[]): RFCsByStatus {
  return rfcs.reduce((acc, rfc) => {
    if (!acc[rfc.status]) {
      acc[rfc.status] = [];
    }
    acc[rfc.status].push(rfc);
    return acc;
  }, {} as RFCsByStatus);
}

// Order statuses logically
const STATUS_ORDER = ['Active', 'Draft', 'Proposed', 'Accepted', 'Implemented', 'Deprecated', 'Unknown'];

function App() {
  const [rfcs, setRfcs] = useState<RFC[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRFC, setSelectedRFC] = useState<RFC | null>(null);

  useEffect(() => {
    async function fetchRFCs() {
      try {
        const rfcPromises = RFC_FILES.map(async (filename) => {
          const response = await fetch(`${BASE_URL}${filename}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch ${filename}`);
          }
          const content = await response.text();
          return parseRFC(filename, content);
        });

        const fetchedRFCs = await Promise.all(rfcPromises);
        // Sort by RFC number
        fetchedRFCs.sort((a, b) => parseInt(a.rfcNumber) - parseInt(b.rfcNumber));
        setRfcs(fetchedRFCs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch RFCs');
      } finally {
        setLoading(false);
      }
    }

    fetchRFCs();
  }, []);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <p className="text-rose text-lg">{error}</p>
        </div>
      </div>
    );
  }

  const rfcsByStatus = groupRFCsByStatus(rfcs);
  const sortedStatuses = Object.keys(rfcsByStatus).sort(
    (a, b) => STATUS_ORDER.indexOf(a) - STATUS_ORDER.indexOf(b)
  );

  return (
    <div className="min-h-screen font-sans">
      <Header totalRFCs={rfcs.length} />
      
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-16">
          {sortedStatuses.map((status) => (
            <StatusSection key={status} status={status}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rfcsByStatus[status].map((rfc) => (
                  <RFCCard
                    key={rfc.filename}
                    rfc={rfc}
                    onClick={() => setSelectedRFC(rfc)}
                  />
                ))}
              </div>
            </StatusSection>
          ))}
        </div>
      </main>

      {selectedRFC && (
        <RFCModal rfc={selectedRFC} onClose={() => setSelectedRFC(null)} />
      )}
    </div>
  );
}

export default App;
