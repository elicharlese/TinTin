import { z } from 'zod';
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Monarch API Types
export const MonarchAccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['STORAGE', 'SEAS', 'SWELL', 'SURF']),
  balance: z.number(),
  currency: z.string(),
  isActive: z.boolean(),
  lastSync: z.string().datetime(),
  metadata: z.record(z.any()).optional()
});

export const MonarchPortfolioSchema = z.object({
  id: z.string(),
  name: z.string(),
  totalValue: z.number(),
  accounts: z.array(MonarchAccountSchema),
  performance: z.object({
    dayChange: z.number(),
    dayChangePercent: z.number(),
    totalReturn: z.number(),
    totalReturnPercent: z.number()
  }),
  allocation: z.array(z.object({
    assetClass: z.string(),
    percentage: z.number(),
    value: z.number()
  }))
});

export const MonarchPositionSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  quantity: z.number(),
  marketValue: z.number(),
  costBasis: z.number(),
  unrealizedGainLoss: z.number(),
  unrealizedGainLossPercent: z.number(),
  account: z.string()
});

export type MonarchAccount = z.infer<typeof MonarchAccountSchema>;
export type MonarchPortfolio = z.infer<typeof MonarchPortfolioSchema>;
export type MonarchPosition = z.infer<typeof MonarchPositionSchema>;

export interface MonarchConfig {
  apiKey: string;
  baseUrl: string;
  timeout?: number;
}

export class MonarchClient {
  private client: AxiosInstance;
  private config: MonarchConfig;

  constructor(config: MonarchConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'TinTin-Integration/1.2.0'
      }
    });

    // Request interceptor for logging
    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      console.log(`[Monarch] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        console.error(`[Monarch] API Error:`, error.response?.data || error.message);
        throw error;
      }
    );
  }

  /**
   * Get all connected accounts across brokers
   */
  async getAccounts(): Promise<MonarchAccount[]> {
    const response = await this.client.get('/accounts');
    return z.array(MonarchAccountSchema).parse(response.data);
  }

  /**
   * Get account by ID
   */
  async getAccount(accountId: string): Promise<MonarchAccount> {
    const response = await this.client.get(`/accounts/${accountId}`);
    return MonarchAccountSchema.parse(response.data);
  }

  /**
   * Get portfolio overview
   */
  async getPortfolio(): Promise<MonarchPortfolio> {
    const response = await this.client.get('/portfolio');
    return MonarchPortfolioSchema.parse(response.data);
  }

  /**
   * Get all positions across accounts
   */
  async getPositions(): Promise<MonarchPosition[]> {
    const response = await this.client.get('/positions');
    return z.array(MonarchPositionSchema).parse(response.data);
  }

  /**
   * Get positions for specific account
   */
  async getAccountPositions(accountId: string): Promise<MonarchPosition[]> {
    const response = await this.client.get(`/accounts/${accountId}/positions`);
    return z.array(MonarchPositionSchema).parse(response.data);
  }

  /**
   * Sync specific broker account
   */
  async syncAccount(accountId: string, brokerType: 'STORAGE' | 'SEAS' | 'SWELL' | 'SURF'): Promise<void> {
    await this.client.post(`/accounts/${accountId}/sync`, { brokerType });
  }

  /**
   * Sync all accounts
   */
  async syncAllAccounts(): Promise<void> {
    await this.client.post('/accounts/sync-all');
  }

  /**
   * Get account transactions
   */
  async getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<any[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await this.client.get(`/accounts/${accountId}/transactions?${params}`);
    return response.data;
  }

  /**
   * Connect new broker account
   */
  async connectBroker(brokerType: 'STORAGE' | 'SEAS' | 'SWELL' | 'SURF', credentials: Record<string, string>): Promise<MonarchAccount> {
    const response = await this.client.post('/accounts/connect', {
      brokerType,
      credentials
    });
    return MonarchAccountSchema.parse(response.data);
  }

  /**
   * Disconnect broker account
   */
  async disconnectBroker(accountId: string): Promise<void> {
    await this.client.delete(`/accounts/${accountId}`);
  }

  /**
   * Get broker connection status
   */
  async getBrokerStatus(): Promise<Record<string, boolean>> {
    const response = await this.client.get('/brokers/status');
    return response.data;
  }

  /**
   * Test connection to Monarch API
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/health');
      return true;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let monarchClient: MonarchClient | null = null;

export function getMonarchClient(): MonarchClient {
  if (!monarchClient) {
    const config: MonarchConfig = {
      apiKey: process.env.MONARCH_API_KEY || '',
      baseUrl: process.env.MONARCH_BASE_URL || 'https://api.monarch.com/v1'
    };

    if (!config.apiKey) {
      throw new Error('MONARCH_API_KEY environment variable is required');
    }

    monarchClient = new MonarchClient(config);
  }

  return monarchClient;
}

export default MonarchClient;
