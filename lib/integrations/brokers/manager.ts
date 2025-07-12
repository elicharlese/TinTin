import { z } from 'zod';
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Broker Types
export type BrokerType = 'STORAGE' | 'SEAS' | 'SWELL' | 'SURF';

export const BrokerAccountSchema = z.object({
  id: z.string(),
  brokerId: z.string(),
  brokerType: z.enum(['STORAGE', 'SEAS', 'SWELL', 'SURF']),
  accountNumber: z.string(),
  accountType: z.enum(['CHECKING', 'SAVINGS', 'TRADING', 'RETIREMENT', 'CREDIT']),
  name: z.string(),
  balance: z.number(),
  availableBalance: z.number().optional(),
  currency: z.string(),
  isActive: z.boolean(),
  lastSync: z.string().datetime(),
  credentials: z.record(z.string()).optional(), // Encrypted credentials
  metadata: z.record(z.any()).optional()
});

export const BrokerTransactionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  brokerTransactionId: z.string(),
  type: z.enum(['BUY', 'SELL', 'DEPOSIT', 'WITHDRAWAL', 'DIVIDEND', 'INTEREST', 'FEE']),
  symbol: z.string().optional(),
  quantity: z.number().optional(),
  price: z.number().optional(),
  amount: z.number(),
  fee: z.number().optional(),
  date: z.string().datetime(),
  description: z.string(),
  category: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

export const BrokerPositionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  symbol: z.string(),
  quantity: z.number(),
  averageCost: z.number(),
  currentPrice: z.number(),
  marketValue: z.number(),
  unrealizedGainLoss: z.number(),
  unrealizedGainLossPercent: z.number(),
  lastUpdated: z.string().datetime()
});

export type BrokerAccount = z.infer<typeof BrokerAccountSchema>;
export type BrokerTransaction = z.infer<typeof BrokerTransactionSchema>;
export type BrokerPosition = z.infer<typeof BrokerPositionSchema>;

export interface BrokerConfig {
  brokerType: BrokerType;
  apiKey?: string;
  apiSecret?: string;
  baseUrl?: string;
  sandbox?: boolean;
}

export abstract class BaseBrokerClient {
  protected client: AxiosInstance;
  protected config: BrokerConfig;
  
  constructor(config: BrokerConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': `TinTin-${config.brokerType}-Integration/1.2.0`
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      console.log(`[${this.config.brokerType}] ${config.method?.toUpperCase()} ${config.url}`);
      return this.authenticateRequest(config);
    });

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        console.error(`[${this.config.brokerType}] API Error:`, error.response?.data || error.message);
        throw error;
      }
    );
  }

  protected abstract authenticateRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig;
  
  abstract getAccounts(): Promise<BrokerAccount[]>;
  abstract getAccount(accountId: string): Promise<BrokerAccount>;
  abstract getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<BrokerTransaction[]>;
  abstract getPositions(accountId: string): Promise<BrokerPosition[]>;
  abstract syncAccount(accountId: string): Promise<void>;
  abstract testConnection(): Promise<boolean>;
}

// STORAGE Broker Client
export class StorageBrokerClient extends BaseBrokerClient {
  constructor(config: BrokerConfig) {
    super({
      ...config,
      brokerType: 'STORAGE',
      baseUrl: config.baseUrl || (config.sandbox ? 
        'https://sandbox-api.storage-broker.com/v1' : 
        'https://api.storage-broker.com/v1')
    });
  }

  protected authenticateRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (this.config.apiKey) {
      config.headers = {
        ...config.headers,
        'X-API-Key': this.config.apiKey
      };
    }
    return config;
  }

  async getAccounts(): Promise<BrokerAccount[]> {
    const response = await this.client.get('/accounts');
    return z.array(BrokerAccountSchema).parse(
      response.data.accounts.map((acc: any) => ({
        ...acc,
        brokerType: 'STORAGE',
        lastSync: new Date().toISOString()
      }))
    );
  }

  async getAccount(accountId: string): Promise<BrokerAccount> {
    const response = await this.client.get(`/accounts/${accountId}`);
    return BrokerAccountSchema.parse({
      ...response.data,
      brokerType: 'STORAGE',
      lastSync: new Date().toISOString()
    });
  }

  async getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<BrokerTransaction[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const response = await this.client.get(`/accounts/${accountId}/transactions?${params}`);
    return z.array(BrokerTransactionSchema).parse(response.data.transactions);
  }

  async getPositions(accountId: string): Promise<BrokerPosition[]> {
    const response = await this.client.get(`/accounts/${accountId}/positions`);
    return z.array(BrokerPositionSchema).parse(response.data.positions);
  }

  async syncAccount(accountId: string): Promise<void> {
    await this.client.post(`/accounts/${accountId}/sync`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/health');
      return true;
    } catch {
      return false;
    }
  }
}

// SEAS Broker Client
export class SeasBrokerClient extends BaseBrokerClient {
  constructor(config: BrokerConfig) {
    super({
      ...config,
      brokerType: 'SEAS',
      baseUrl: config.baseUrl || (config.sandbox ? 
        'https://sandbox.seas-trading.com/api/v1' : 
        'https://api.seas-trading.com/v1')
    });
  }

  protected authenticateRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (this.config.apiKey && this.config.apiSecret) {
      const timestamp = Date.now().toString();
      const signature = this.createSignature(config.method || 'GET', config.url || '', timestamp);
      
      config.headers = {
        ...config.headers,
        'X-SEAS-API-KEY': this.config.apiKey,
        'X-SEAS-TIMESTAMP': timestamp,
        'X-SEAS-SIGNATURE': signature
      };
    }
    return config;
  }

  private createSignature(method: string, url: string, timestamp: string): string {
    // SEAS-specific signature logic would go here
    const crypto = require('crypto');
    const message = `${method}${url}${timestamp}`;
    return crypto.createHmac('sha256', this.config.apiSecret).update(message).digest('hex');
  }

  async getAccounts(): Promise<BrokerAccount[]> {
    const response = await this.client.get('/accounts');
    return z.array(BrokerAccountSchema).parse(
      response.data.map((acc: any) => ({
        ...acc,
        brokerType: 'SEAS',
        lastSync: new Date().toISOString()
      }))
    );
  }

  async getAccount(accountId: string): Promise<BrokerAccount> {
    const response = await this.client.get(`/accounts/${accountId}`);
    return BrokerAccountSchema.parse({
      ...response.data,
      brokerType: 'SEAS',
      lastSync: new Date().toISOString()
    });
  }

  async getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<BrokerTransaction[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('from', startDate);
    if (endDate) params.append('to', endDate);
    
    const response = await this.client.get(`/accounts/${accountId}/history?${params}`);
    return z.array(BrokerTransactionSchema).parse(response.data.trades);
  }

  async getPositions(accountId: string): Promise<BrokerPosition[]> {
    const response = await this.client.get(`/accounts/${accountId}/portfolio`);
    return z.array(BrokerPositionSchema).parse(response.data.holdings);
  }

  async syncAccount(accountId: string): Promise<void> {
    await this.client.post(`/accounts/${accountId}/refresh`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/ping');
      return true;
    } catch {
      return false;
    }
  }
}

// SWELL Broker Client  
export class SwellBrokerClient extends BaseBrokerClient {
  constructor(config: BrokerConfig) {
    super({
      ...config,
      brokerType: 'SWELL',
      baseUrl: config.baseUrl || 'https://api.swell-invest.com/v2'
    });
  }

  protected authenticateRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (this.config.apiKey) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${this.config.apiKey}`
      };
    }
    return config;
  }

  async getAccounts(): Promise<BrokerAccount[]> {
    const response = await this.client.get('/user/accounts');
    return z.array(BrokerAccountSchema).parse(
      response.data.data.map((acc: any) => ({
        ...acc,
        brokerType: 'SWELL',
        lastSync: new Date().toISOString()
      }))
    );
  }

  async getAccount(accountId: string): Promise<BrokerAccount> {
    const response = await this.client.get(`/accounts/${accountId}/summary`);
    return BrokerAccountSchema.parse({
      ...response.data.data,
      brokerType: 'SWELL',
      lastSync: new Date().toISOString()
    });
  }

  async getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<BrokerTransaction[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const response = await this.client.get(`/accounts/${accountId}/activities?${params}`);
    return z.array(BrokerTransactionSchema).parse(response.data.data);
  }

  async getPositions(accountId: string): Promise<BrokerPosition[]> {
    const response = await this.client.get(`/accounts/${accountId}/positions`);
    return z.array(BrokerPositionSchema).parse(response.data.data);
  }

  async syncAccount(accountId: string): Promise<void> {
    await this.client.post(`/accounts/${accountId}/sync`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/user/profile');
      return true;
    } catch {
      return false;
    }
  }
}

// SURF Broker Client
export class SurfBrokerClient extends BaseBrokerClient {
  constructor(config: BrokerConfig) {
    super({
      ...config,
      brokerType: 'SURF',
      baseUrl: config.baseUrl || 'https://surf-financial.com/api/v1'
    });
  }

  protected authenticateRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (this.config.apiKey && this.config.apiSecret) {
      const auth = Buffer.from(`${this.config.apiKey}:${this.config.apiSecret}`).toString('base64');
      config.headers = {
        ...config.headers,
        'Authorization': `Basic ${auth}`
      };
    }
    return config;
  }

  async getAccounts(): Promise<BrokerAccount[]> {
    const response = await this.client.get('/customer/accounts');
    return z.array(BrokerAccountSchema).parse(
      response.data.accounts.map((acc: any) => ({
        ...acc,
        brokerType: 'SURF',
        lastSync: new Date().toISOString()
      }))
    );
  }

  async getAccount(accountId: string): Promise<BrokerAccount> {
    const response = await this.client.get(`/accounts/${accountId}`);
    return BrokerAccountSchema.parse({
      ...response.data.account,
      brokerType: 'SURF',
      lastSync: new Date().toISOString()
    });
  }

  async getTransactions(accountId: string, startDate?: string, endDate?: string): Promise<BrokerTransaction[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('from_date', startDate);
    if (endDate) params.append('to_date', endDate);
    
    const response = await this.client.get(`/accounts/${accountId}/transactions?${params}`);
    return z.array(BrokerTransactionSchema).parse(response.data.transactions);
  }

  async getPositions(accountId: string): Promise<BrokerPosition[]> {
    const response = await this.client.get(`/accounts/${accountId}/holdings`);
    return z.array(BrokerPositionSchema).parse(response.data.holdings);
  }

  async syncAccount(accountId: string): Promise<void> {
    await this.client.put(`/accounts/${accountId}/sync`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/status');
      return true;
    } catch {
      return false;
    }
  }
}

// Broker Factory
export class BrokerFactory {
  static createClient(brokerType: BrokerType, config: Omit<BrokerConfig, 'brokerType'>): BaseBrokerClient {
    const fullConfig = { ...config, brokerType };
    
    switch (brokerType) {
      case 'STORAGE':
        return new StorageBrokerClient(fullConfig);
      case 'SEAS':
        return new SeasBrokerClient(fullConfig);
      case 'SWELL':
        return new SwellBrokerClient(fullConfig);
      case 'SURF':
        return new SurfBrokerClient(fullConfig);
      default:
        throw new Error(`Unsupported broker type: ${brokerType}`);
    }
  }
}

// Multi-Broker Manager
export class BrokerManager {
  private clients: Map<BrokerType, BaseBrokerClient> = new Map();

  constructor() {
    this.initializeClients();
  }

  private initializeClients(): void {
    const brokerConfigs: Record<BrokerType, Omit<BrokerConfig, 'brokerType'>> = {
      STORAGE: {
        apiKey: process.env.STORAGE_API_KEY,
        sandbox: process.env.NODE_ENV !== 'production'
      },
      SEAS: {
        apiKey: process.env.SEAS_API_KEY,
        apiSecret: process.env.SEAS_API_SECRET,
        sandbox: process.env.NODE_ENV !== 'production'
      },
      SWELL: {
        apiKey: process.env.SWELL_API_KEY
      },
      SURF: {
        apiKey: process.env.SURF_API_KEY,
        apiSecret: process.env.SURF_API_SECRET
      }
    };

    Object.entries(brokerConfigs).forEach(([brokerType, config]) => {
      if (config.apiKey) {
        try {
          const client = BrokerFactory.createClient(brokerType as BrokerType, config);
          this.clients.set(brokerType as BrokerType, client);
        } catch (error) {
          console.warn(`Failed to initialize ${brokerType} client:`, error);
        }
      }
    });
  }

  getClient(brokerType: BrokerType): BaseBrokerClient | undefined {
    return this.clients.get(brokerType);
  }

  getAvailableBrokers(): BrokerType[] {
    return Array.from(this.clients.keys());
  }

  async getAllAccounts(): Promise<BrokerAccount[]> {
    const accounts: BrokerAccount[] = [];
    
    for (const [brokerType, client] of this.clients.entries()) {
      try {
        const brokerAccounts = await client.getAccounts();
        accounts.push(...brokerAccounts);
      } catch (error) {
        console.error(`Failed to get accounts from ${brokerType}:`, error);
      }
    }
    
    return accounts;
  }

  async syncAllAccounts(): Promise<void> {
    const accounts = await this.getAllAccounts();
    
    for (const account of accounts) {
      const client = this.getClient(account.brokerType);
      if (client) {
        try {
          await client.syncAccount(account.id);
        } catch (error) {
          console.error(`Failed to sync account ${account.id}:`, error);
        }
      }
    }
  }

  async testAllConnections(): Promise<Record<BrokerType, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const [brokerType, client] of this.clients.entries()) {
      try {
        results[brokerType] = await client.testConnection();
      } catch {
        results[brokerType] = false;
      }
    }
    
    return results as Record<BrokerType, boolean>;
  }
}

// Singleton instance
let brokerManager: BrokerManager | null = null;

export function getBrokerManager(): BrokerManager {
  if (!brokerManager) {
    brokerManager = new BrokerManager();
  }
  return brokerManager;
}

export default BrokerManager;
