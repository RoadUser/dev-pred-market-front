import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '@/services/api-service';
import type { EventDetailResult, MarketDetail } from '@/types';
import Loading from '@/components/Shared/Loading';
import { pushMessage } from '@/features/snackbar/snackbarSlice';
import { useDispatch } from 'react-redux';

function toOdds(totals: Record<string, number>): { outcome: string; amount: number; pct: number }[] {
  const entries = Object.entries(totals || {});
  const sum = entries.reduce((s, [, v]) => s + Number(v || 0), 0) || 1;
  return entries.map(([k, v]) => ({ outcome: k, amount: Number(v || 0), pct: Math.round((Number(v || 0) / sum) * 100) }));
}

export default function MarketDetail() {
  const { eventId } = useParams();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<MarketDetail | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [outcome, setOutcome] = useState<'YES'|'NO'>('YES');

  const fetchEvent = async () => {
    if (!eventId) return;
    setLoading(true); setError(null);
    try {
      const res: EventDetailResult = await api.getEvent(eventId);
      setEvent(res.event);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load event');
    } finally { setLoading(false); }
  };

  useEffect(() => { void fetchEvent(); }, [eventId]);

  const odds = useMemo(() => toOdds(event?.totals || {}), [event]);

  const place = async () => {
    if (!eventId) return;
    if (!Number.isInteger(amount) || amount <= 0) { dispatch(pushMessage({ type: 'error', text: 'Amount must be a positive integer' })); return; }
    try {
      await api.placeBet(eventId, outcome, amount);
      dispatch(pushMessage({ type: 'success', text: 'Bet submitted. Refreshing...' }));
      setAmount(0);
      await fetchEvent();
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Bet failed' }));
    }
  };

  const claim = async () => {
    if (!eventId) return;
    try {
      await api.claim(eventId);
      dispatch(pushMessage({ type: 'success', text: 'Claim submitted. Check your balance in Portfolio.' }));
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Claim failed' }));
    }
  };

  if (loading) return <Loading text="Loading market..." />;
  if (error || !event) return <div className="card p-6 text-rose-700 bg-rose-50 border-rose-200">{error || 'Market not found'}</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-2">
            <span className={`badge ${event.status === 'OPEN' ? 'bg-emerald-100 text-emerald-700' : event.status === 'CLOSED' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>{event.status}</span>
            {event.winningOutcome ? (
              <span className="badge bg-indigo-100 text-indigo-700">Winner: {event.winningOutcome}</span>
            ) : null}
          </div>
          <h2 className="text-2xl font-bold mb-2">{event.title}</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{event.description || 'No description'}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
              <div className="text-gray-500 text-sm">Closes</div>
              <div className="text-gray-900 font-semibold">{new Date(event.closesAt).toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
              <div className="text-gray-500 text-sm">Created</div>
              <div className="text-gray-900 font-semibold">{new Date(event.createdAt).toLocaleString()}</div>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
              <div className="text-gray-500 text-sm">Creator</div>
              <div className="text-gray-900 font-mono text-xs break-all">{event.creatorPubkey}</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-4">Liquidity & Odds</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {odds.map(o => (
              <div key={o.outcome} className="p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-gray-600">Outcome</div>
                  <div className="font-semibold">{o.outcome}</div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="text-gray-600">Total</div>
                  <div className="font-semibold">{o.amount}</div>
                </div>
                <div className="mt-3 bg-gray-100 rounded-full h-3">
                  <div className="h-3 bg-blue-600 rounded-full" style={{ width: `${o.pct}%` }} />
                </div>
                <div className="text-right text-sm text-gray-600 mt-1">{o.pct}% implied</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-2">Place a Bet</h3>
          <div className="space-y-3 mt-3">
            <label className="block text-sm text-gray-600">Outcome</label>
            <select className="input" value={outcome} onChange={e => setOutcome(e.target.value as 'YES'|'NO')}>
              <option value="YES">YES</option>
              <option value="NO">NO</option>
            </select>
            <label className="block text-sm text-gray-600">Amount (integer)</label>
            <input type="number" className="input" value={amount} onChange={e => setAmount(Number(e.target.value))} />
            <button onClick={place} disabled={event.status !== 'OPEN'} className="btn btn-primary w-full">Place Bet</button>
            {event.status !== 'OPEN' && <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">Market not open for betting.</div>}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-2">Claim Payout</h3>
          <p className="text-sm text-gray-600 mb-3">If this market is RESOLVED and you have winning stakes, you can claim your payout.</p>
          <button onClick={claim} disabled={event.status !== 'RESOLVED'} className="btn btn-secondary w-full">Claim</button>
          {event.status !== 'RESOLVED' && <div className="text-sm text-gray-600 mt-2">Available after resolution.</div>}
        </div>
      </div>
    </div>
  );
}
