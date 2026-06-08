import type { ContractResponse } from '@/types';
import { storageService } from './storage-service';

// HotPocket client is provided via window by the CDN script
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const HotPocket = (window as any).HotPocket;

type HPClientLike = {
  connect: () => Promise<boolean>;
  submitContractReadRequest: (payload: string) => Promise<unknown>;
  submitContractInput: (payload: string) => Promise<{ submissionStatus: Promise<{ status: string; reason?: string }> }>;
  on: (event: string, handler: (result: { outputs: unknown[] }) => void) => void;
};

export default class ContractService {
  private static instance: ContractService;
  static getInstance() { if (!this.instance) this.instance = new ContractService(); return this.instance; }

  private client: HPClientLike | null = null;
  private keyPair: unknown | null = null;
  private servers: string[] = [];
  private mockMode = false;

  private constructor() {}

  async init(): Promise<{ connected: boolean; publicKey?: string }>
  {
    const mockEnv = import.meta.env.VITE_MOCK_MODE;
    this.mockMode = String(mockEnv).toLowerCase() === 'true';

    const urls = (import.meta.env.VITE_CONTRACT_URLS || '').split(',').map(s => s.trim()).filter(Boolean);
    this.servers = urls.length ? urls : ['wss://localhost:8081'];

    if (this.mockMode) {
      console.warn('\uD83D\uDD27 Running in MOCK MODE - using simulated data');
      return { connected: true, publicKey: 'mock-public-key' };
    }

    if (!HotPocket || typeof HotPocket.generateKeys !== 'function' || typeof HotPocket.createClient !== 'function') {
      throw new Error('HotPocket client not found. Ensure CDN scripts are loaded in index.html');
    }

    if (!this.servers.length || this.servers.some(s => /example|your|placeholder/i.test(s))) {
      throw new Error('Please configure valid HotPocket server URLs in .env (VITE_CONTRACT_URLS) or enable VITE_MOCK_MODE=true');
    }

    this.keyPair = await HotPocket.generateKeys();
    this.client = await HotPocket.createClient(this.servers, this.keyPair /* JSON protocol by default */);

    if (!this.client || typeof this.client.connect !== 'function' || typeof this.client.on !== 'function') {
      throw new Error('HotPocket client created but missing required methods. Check server availability or enable mock mode.');
    }

    // Optional event handlers
    const events = HotPocket.events || {};
    if (events.contractOutput) {
      this.client.on(events.contractOutput, (result: { outputs: unknown[] }) => {
        // Log outputs for visibility
        try {
          result.outputs.forEach(o => {
            let parsed: unknown = o;
            if (typeof o === 'string') {
              try { parsed = JSON.parse(o); } catch { parsed = o; }
            }
            console.debug('[Contract Output]', parsed);
          });
        } catch (e) { console.warn('Error handling contract output', e); }
      });
    }

    const ok = await this.client.connect();
    if (!ok) throw new Error('Failed to connect to HotPocket servers. Verify URLs or enable mock mode.');

    // Store servers for future sessions
    storageService.set('servers', this.servers);

    // Extract public key if available on client (not standardized; best-effort)
    let pub = '';
    try { pub = (this.keyPair && (this.keyPair as { publicKey?: string }).publicKey) || ''; } catch {}

    return { connected: true, publicKey: pub };
  }

  async submitContractReadRequest<T = unknown>(message: Record<string, unknown>): Promise<ContractResponse<T>> {
    if (this.mockMode) return this.mockRead<T>(message);
    if (!this.client) throw new Error('Client not initialized. Call init().');
    const result = await this.client.submitContractReadRequest(JSON.stringify(message));
    return this.parseResponse<T>(result);
  }

  async submitInputToContract(message: Record<string, unknown>): Promise<'accepted'> {
    if (this.mockMode) {
      await new Promise(r => setTimeout(r, 150));
      console.log('Mock submitInputToContract:', message);
      return 'accepted';
    }
    if (!this.client) throw new Error('Client not initialized. Call init().');
    const input = await this.client.submitContractInput(JSON.stringify(message));
    const status = await input.submissionStatus;
    if (status.status !== 'accepted') {
      throw new Error(`Ledger rejection: ${status.reason || 'Unknown reason'}`);
    }
    return 'accepted';
  }

  // --- Helpers ---
  private parseResponse<T>(result: unknown): ContractResponse<T> {
    if (typeof result === 'string') {
      try { return JSON.parse(result) as ContractResponse<T>; } catch { /* fallthrough */ }
    }
    return result as ContractResponse<T>;
  }

  // --- Mock Mode Implementations ---
  private async mockRead<T>(message: Record<string, unknown>): Promise<ContractResponse<T>> {
    await new Promise(r => setTimeout(r, 120));
    const action = String(message.action || '').toLowerCase();

    if (action === 'getinfo') {
      return { ok: true, data: { contract: 'prediction-market-contract', dbPath: 'mock.db', adminConfigured: false } } as ContractResponse<T>;
    }
    if (action === 'getbalance') {
      const balance = Number(storageService.get('balance', 1000));
      return { ok: true, data: { balance } } as ContractResponse<T>;
    }
    if (action === 'listevents') {
      const events = storageService.get('events', [
        { eventId: 'e1', title: 'Will it rain tomorrow?', status: 'OPEN', closesAt: Date.now() + 3600_000, createdAt: Date.now() - 86_400_000, winningOutcome: null },
        { eventId: 'e2', title: 'Team A wins the final', status: 'CLOSED', closesAt: Date.now() - 3_600_000, createdAt: Date.now() - 172_800_000, winningOutcome: null },
      ] as unknown);
      return { ok: true, data: { events } } as ContractResponse<T>;
    }
    if (action === 'getevent') {
      const eventId = String(message.eventId || 'e1');
      const detail = {
        event: {
          eventId,
          creatorPubkey: 'mock-public-key',
          title: 'Will it rain tomorrow?',
          description: 'Weather forecast based market',
          status: 'OPEN',
          closesAt: Date.now() + 3_600_000,
          createdAt: Date.now() - 86_400_000,
          resolvedAt: null,
          winningOutcome: null,
          outcomes: ['YES','NO'],
          totals: { YES: 120, NO: 80 }
        }
      };
      return { ok: true, data: detail } as ContractResponse<T>;
    }

    return { ok: true, data: null } as ContractResponse<T>;
  }
}
