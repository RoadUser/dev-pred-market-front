export type MarketStatus = 'OPEN' | 'CLOSED' | 'RESOLVED';

export interface ContractOk<T> { ok: true; data: T }
export interface ContractErr { ok: false; error: { code?: string | number; message: string } }
export type ContractResponse<T> = ContractOk<T> | ContractErr;

export interface GetInfo {
  contract: 'prediction-market-contract';
  dbPath: string;
  adminConfigured: boolean;
}

export interface BalanceResult { balance: number }

export interface MarketSummary {
  eventId: string;
  title: string;
  status: MarketStatus;
  closesAt: number;
  createdAt: number;
  winningOutcome?: 'YES' | 'NO' | null;
}

export interface MarketDetailCore {
  eventId: string;
  creatorPubkey: string;
  title: string;
  description: string;
  status: MarketStatus;
  closesAt: number;
  createdAt: number;
  resolvedAt?: number | null;
  winningOutcome?: 'YES' | 'NO' | null;
}

export interface MarketDetail extends MarketDetailCore {
  outcomes: ('YES' | 'NO')[] | string[];
  totals: Record<string, number>;
}

export interface EventDetailResult { event: MarketDetail }

export interface EventsListResult { events: MarketSummary[] }

export interface CreateEventInput {
  title: string;
  description?: string;
  closesAt: number; // epoch ms
  // Contract enforces exactly ["YES","NO"], but we keep field for completeness
  outcomes: ['YES','NO'];
}

export interface ClaimResult {
  payout: number;
  totalPool?: number;
  winPool?: number;
  myWinAmt?: number;
  note?: string;
}
