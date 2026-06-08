import { useState } from 'react';
import api from '@/services/api-service';
import { pushMessage } from '@/features/snackbar/snackbarSlice';
import { useDispatch } from 'react-redux';

export default function CreateMarket() {
  const dispatch = useDispatch();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [closesAt, setClosesAt] = useState(''); // datetime-local
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { dispatch(pushMessage({ type: 'error', text: 'Title is required' })); return; }
    const ts = Date.parse(closesAt);
    if (!Number.isFinite(ts) || ts <= Date.now()) { dispatch(pushMessage({ type: 'error', text: 'Close time must be a future datetime' })); return; }
    setSubmitting(true);
    try {
      // Contract enforces outcomes to exactly ['YES','NO']
      await api.createEvent({ title: title.trim(), description: description.trim(), closesAt: ts, outcomes: ['YES','NO'] });
      dispatch(pushMessage({ type: 'success', text: 'Market creation submitted. It will appear in the list shortly.' }));
      setTitle(''); setDescription(''); setClosesAt('');
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Failed to create market' }));
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8 mb-6">
        <h1 className="text-3xl font-bold mb-2">Create Market</h1>
        <p className="text-blue-100">YES/NO market with a future close time. Minimum bet is enforced by the contract.</p>
      </div>

      <form onSubmit={submit} className="card p-6 space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Title</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} maxLength={140} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Description</label>
          <textarea className="input h-32" value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Closes At</label>
          <input type="datetime-local" className="input" value={closesAt} onChange={e => setClosesAt(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Outcomes</label>
          <div className="flex gap-2">
            <span className="badge bg-emerald-100 text-emerald-700">YES</span>
            <span className="badge bg-rose-100 text-rose-700">NO</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">This contract strictly enforces outcomes to be exactly YES/NO.</p>
        </div>
        <div className="flex gap-3">
          <button disabled={submitting} className="btn btn-primary">Create</button>
          <button type="button" onClick={() => { setTitle(''); setDescription(''); setClosesAt(''); }} className="btn btn-ghost">Clear</button>
        </div>
      </form>
    </div>
  );
}
