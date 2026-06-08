import { useState } from 'react';
import api from '@/services/api-service';
import { pushMessage } from '@/features/snackbar/snackbarSlice';
import { useDispatch } from 'react-redux';

export default function AdminResolve() {
  const dispatch = useDispatch();
  const [eventId, setEventId] = useState('');
  const [winning, setWinning] = useState<'YES'|'NO'>('YES');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId.trim()) { dispatch(pushMessage({ type: 'error', text: 'Event ID is required' })); return; }
    setSubmitting(true);
    try {
      await api.resolveEvent(eventId.trim(), winning);
      dispatch(pushMessage({ type: 'success', text: 'Resolve submitted. If not admin, it will be rejected.' }));
      setEventId(''); setWinning('YES');
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Resolve failed' }));
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8 mb-6">
        <h1 className="text-3xl font-bold mb-2">Admin: Resolve Event</h1>
        <p className="text-blue-100">Resolution is enforced by contract. Only the configured admin key can resolve.</p>
      </div>

      <form onSubmit={submit} className="card p-6 max-w-xl space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Event ID</label>
          <input className="input" value={eventId} onChange={e => setEventId(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Winning Outcome</label>
          <select className="input" value={winning} onChange={e => setWinning(e.target.value as 'YES'|'NO')}>
            <option value="YES">YES</option>
            <option value="NO">NO</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-primary" disabled={submitting}>Resolve</button>
          <button type="button" onClick={() => { setEventId(''); setWinning('YES'); }} className="btn btn-ghost">Clear</button>
        </div>
      </form>
    </div>
  );
}
