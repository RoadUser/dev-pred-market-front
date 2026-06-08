import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setConnected, setServers } from '@/features/auth/authSlice';
import ContractService from '@/services/contract-service';
import AppRoutes from '@/routes/routes';
import Loading from '@/components/Shared/Loading';

export default function App() {
  const dispatch = useDispatch();
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await ContractService.getInstance().init();
        dispatch(setConnected({ connected: res.connected, publicKey: res.publicKey }));
        const envServers = (import.meta.env.VITE_CONTRACT_URLS || '').split(',').map(s => s.trim()).filter(Boolean);
        if (envServers.length) dispatch(setServers(envServers));
        setInitialized(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to initialize HotPocket client. Please check VITE_CONTRACT_URLS or enable VITE_MOCK_MODE=true.');
      }
    };
    void init();
  }, [dispatch]);

  if (error) return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="card p-6 border-rose-200 bg-rose-50 text-rose-700">
        <h2 className="text-xl font-semibold mb-2">Initialization Error</h2>
        <p className="mb-2">{error}</p>
        <ul className="list-disc list-inside text-sm text-rose-800">
          <li>Ensure the HotPocket CDN is loaded in index.html</li>
          <li>Set valid WebSocket URLs in .env (VITE_CONTRACT_URLS) or enable VITE_MOCK_MODE=true</li>
          <li>Verify your nodes are reachable over wss://</li>
        </ul>
      </div>
    </div>
  );

  if (!initialized) return <Loading text="Connecting to contract..." />;

  return <AppRoutes />;
}
