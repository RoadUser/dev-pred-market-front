import ContractService from './contract-service';
import type { BalanceResult, ClaimResult, ContractResponse, EventDetailResult, EventsListResult, GetInfo, MarketStatus, CreateEventInput } from '@/types';

export class ApiService {
  private static instance: ApiService;
  private contract = ContractService.getInstance();

  static getInstance(): ApiService { if (!this.instance) this.instance = new ApiService(); return this.instance; }

  // Info
  async getInfo(): Promise<GetInfo> {
    const res = await this.contract.submitContractReadRequest<GetInfo>({ action: 'getInfo' });
    if (!res.ok) throw new Error(res.error.message);
    return res.data;
  }

  // Wallet
  async getBalance(): Promise<BalanceResult> {
    const res = await this.contract.submitContractReadRequest<BalanceResult>({ action: 'getBalance' });
    if (!res.ok) throw new Error(res.error.message);
    return res.data;
  }

  async deposit(amount: number): Promise<'accepted'> {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error('Amount must be a positive integer');
    return this.contract.submitInputToContract({ action: 'deposit', amount });
  }

  // Markets
  async listEvents(status?: MarketStatus): Promise<EventsListResult> {
    const payload: Record<string, unknown> = { action: 'listEvents' };
    if (status) payload.status = status.toUpperCase();
    const res = await this.contract.submitContractReadRequest<EventsListResult>(payload);
    if (!res.ok) throw new Error(res.error.message);
    return res.data;
  }

  async getEvent(eventId: string): Promise<EventDetailResult> {
    const res = await this.contract.submitContractReadRequest<EventDetailResult>({ action: 'getEvent', eventId });
    if (!res.ok) throw new Error(res.error.message);
    return res.data;
  }

  async createEvent(input: CreateEventInput): Promise<'accepted'> {
    // Backend enforces outcomes to exactly ["YES","NO"]. Ensure we comply.
    const outcomes: ['YES','NO'] = ['YES','NO'];
    const payload = {
      action: 'createEvent',
      title: input.title,
      description: input.description ?? '',
      closesAt: input.closesAt,
      outcomes
    };
    return this.contract.submitInputToContract(payload);
  }

  async placeBet(eventId: string, outcome: 'YES'|'NO', amount: number): Promise<'accepted'> {
    if (!Number.isInteger(amount) || amount <= 0) throw new Error('Amount must be a positive integer');
    return this.contract.submitInputToContract({ action: 'placeBet', eventId, outcome, amount });
  }

  async resolveEvent(eventId: string, winningOutcome: 'YES'|'NO'): Promise<'accepted'> {
    return this.contract.submitInputToContract({ action: 'resolveEvent', eventId, winningOutcome });
  }

  async claim(eventId: string): Promise<'accepted'> {
    return this.contract.submitInputToContract({ action: 'claim', eventId });
  }
}

export default ApiService.getInstance();
