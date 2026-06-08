import { useEffect, useMemo, useState } from 'react';
import api from '@/services/api-service';
import type { MarketStatus, MarketSummary } from '@/types';
import Loading from '@/components/Shared/Loading';
import { Link } from 'react-router-dom';

const statusTabs: (MarketStatus | 'ALL')[] = ['ALL','OPEN','CLOSED','RESOLVED'];

export default function MarketsList() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<MarketSummary[]>([]);
  const [tab, setTab] = useState<MarketStatus | 'ALL'>('OPEN');

  const fetchEvents = async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.listEvents(tab === 'ALL' ? undefined : tab);
      setEvents(res.events || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load markets');
    } finally { setLoading(false); }
  };

  useEffect(() => { void fetchEvents(); }, [tab]);

  const filtered = useMemo(() => events, [events]);

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8 mb-6">
        <h1 className="text-3xl font-bold mb-2">Prediction Markets</h1>
        <p className="text-blue-100">Browse open, closed and resolved markets. Place your predictions and claim payouts.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {statusTabs.map(s => (
          <button key={s} onClick={() => setTab(s)} className={`btn ${tab === s ? 'bg-blue-600 text-white' : 'btn-ghost'}`}>
            {s}
          </button>
        ))}
        <button onClick={fetchEvents} className="btn btn-secondary ml-auto">Refresh</button>
      </div>

      {loading && <Loading text="Loading markets..." />}
      {error && <div className="card p-4 border-rose-200 bg-rose-50 text-rose-700">{error}</div>}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(ev => (
            <div key={ev.eventId} className="card p-6 hover:shadow-xl transition">
              <div className="flex items-center justify-between mb-2">
                <span className={`badge ${ev.status === 'OPEN' ? 'bg-emerald-100 text-emerald-700' : ev.status === 'CLOSED' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>{ev.status}</span>
                {ev.winningOutcome ? (
                  <span className="badge bg-indigo-100 text-indigo-700">Winner: {ev.winningOutcome}</span>
                ) : null}
              </div>
              <h3 className="text-lg font-semibold mb-2 line-clamp-2">{ev.title}</h3>
              <p className="text-sm text-gray-600">Closes: {new Date(ev.closesAt).toLocaleString()}</p>
              <div className="mt-4 flex gap-2">
                <Link to={`/markets/${ev.eventId}`} className="btn btn-primary flex-1">View</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
