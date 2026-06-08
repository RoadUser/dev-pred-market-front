import { useEffect, useState } from 'react';
import api from '@/services/api-service';
import type { BalanceResult } from '@/types';
import Loading from '@/components/Shared/Loading';
import { pushMessage } from '@/features/snackbar/snackbarSlice';
import { useDispatch } from 'react-redux';

export default function Portfolio() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [amount, setAmount] = useState<number>(0);

  const loadBalance = async () => {
    setLoading(true);
    try {
      const b: BalanceResult = await api.getBalance();
      setBalance(b.balance);
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Failed to load balance' }));
    } finally { setLoading(false); }
  };

  useEffect(() => { void loadBalance(); }, []);

  const deposit = async () => {
    if (!Number.isInteger(amount) || amount <= 0) { dispatch(pushMessage({ type: 'error', text: 'Amount must be a positive integer' })); return; }
    try {
      await api.deposit(amount);
      dispatch(pushMessage({ type: 'success', text: 'Deposit submitted' }));
      setAmount(0);
      await loadBalance();
    } catch (e) {
      dispatch(pushMessage({ type: 'error', text: e instanceof Error ? e.message : 'Deposit failed' }));
    }
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8 mb-6">
        <h1 className="text-3xl font-bold mb-2">Your Portfolio</h1>
        <p className="text-blue-100">Manage your contract balance and review your session activity.</p>
      </div>

      {loading ? <Loading text="Loading balance..." /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-semibold mb-2">Balance</h3>
            <p className="text-4xl font-bold">{balance}</p>
            <div className="mt-4 flex gap-2">
              <button onClick={loadBalance} className="btn btn-secondary">Refresh</button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-semibold mb-2">Deposit</h3>
            <label className="block text-sm text-gray-600 mb-1">Amount (integer)</label>
            <input type="number" className="input" value={amount} onChange={e => setAmount(Number(e.target.value))} />
            <button onClick={deposit} className="btn btn-primary mt-3">Deposit</button>
            <p className="text-xs text-gray-500 mt-2">For demo/testing only. Contract balance is tracked per HotPocket key pair.</p>
          </div>
        </div>
      )}
    </div>
  );
}
