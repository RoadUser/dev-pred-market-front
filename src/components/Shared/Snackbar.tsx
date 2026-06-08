import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { removeMessage } from '@/features/snackbar/snackbarSlice';
import { XCircle, Check, Info } from 'lucide-react';

export default function Snackbar() {
  const messages = useSelector((s: RootState) => s.snackbar.messages);
  const dispatch = useDispatch();

  return (
    <div className="fixed bottom-4 right-4 space-y-3 z-50">
      {messages.map(m => (
        <div key={m.id} className="flex items-center gap-3 bg-white rounded-lg shadow-lg border border-gray-200 px-4 py-3 min-w-[280px]">
          {m.type === 'success' && <Check className="w-5 h-5 text-emerald-600" />}
          {m.type === 'error' && <XCircle className="w-5 h-5 text-rose-600" />}
          {m.type === 'info' && <Info className="w-5 h-5 text-blue-600" />}
          <div className="text-gray-800 text-sm">{m.text}</div>
          <button className="ml-auto text-gray-500 hover:text-gray-700" onClick={() => dispatch(removeMessage(m.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
