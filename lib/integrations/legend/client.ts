import { z } from 'zod';
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Legend API Types
export const LegendWatchlistSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['WATERFALL', 'STANDARD', 'MOMENTUM', 'VALUE']),
  symbols: z.array(z.string()),
  criteria: z.record(z.any()),
  performance: z.object({
    totalReturn: z.number(),
    volatility: z.number(),
    sharpeRatio: z.number(),
    maxDrawdown: z.number()
  }),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  isActive: z.boolean()
});

export const LegendAnalyticsSchema = z.object({
  symbol: z.string(),
  metrics: z.object({
    price: z.number(),
    change: z.number(),
    changePercent: z.number(),
    volume: z.number(),
    marketCap: z.number().optional(),
    pe: z.number().optional(),
    eps: z.number().optional(),
    dividend: z.number().optional()
  }),
  technicals: z.object({
    rsi: z.number(),
    macd: z.number(),
    sma20: z.number(),
    sma50: z.number(),
    bollinger: z.object({
      upper: z.number(),
      middle: z.number(),
      lower: z.number()
    })
  }),
  fundamentals: z.object({
    revenue: z.number().optional(),
    netIncome: z.number().optional(),
    bookValue: z.number().optional(),
    debtToEquity: z.number().optional(),
    roe: z.number().optional()
  }),
  waterfallLevel: z.number(), // Waterfall priority level (1-10)
  recommendation: z.enum(['STRONG_BUY', 'BUY', 'HOLD', 'SELL', 'STRONG_SELL']),
  timestamp: z.string().datetime()
});

export const LegendWaterfallCriteriaSchema = z.object({
  minMarketCap: z.number().optional(),
  maxPE: z.number().optional(),
  minDividend: z.number().optional(),
  minVolume: z.number().optional(),
  sectors: z.array(z.string()).optional(),
  excludeSymbols: z.array(z.string()).optional(),
  technicalFilters: z.object({
    minRSI: z.number().optional(),
    maxRSI: z.number().optional(),
    aboveSMA: z.boolean().optional(),
    bullishMACD: z.boolean().optional()
  }).optional(),
  fundamentalFilters: z.object({
    minROE: z.number().optional(),
    maxDebtRatio: z.number().optional(),
    profitGrowth: z.number().optional()
  }).optional()
});

export type LegendWatchlist = z.infer<typeof LegendWatchlistSchema>;
export type LegendAnalytics = z.infer<typeof LegendAnalyticsSchema>;
export type LegendWaterfallCriteria = z.infer<typeof LegendWaterfallCriteriaSchema>;

export interface LegendConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export class LegendClient {
  private client: AxiosInstance;
  private config: LegendConfig;

  constructor(config: LegendConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://api.legend.com/v1',
      timeout: config.timeout || 30000,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'TinTin-Legend-Integration/1.2.0'
      }
    });

    // Request interceptor for logging
    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      console.log(`[Legend] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        console.error(`[Legend] API Error:`, error.response?.data || error.message);
        throw error;
      }
    );
  }

  /**
   * Get all watchlists
   */
  async getWatchlists(): Promise<LegendWatchlist[]> {
    const response = await this.client.get('/watchlists');
    return z.array(LegendWatchlistSchema).parse(response.data);
  }

  /**
   * Get watchlist by ID
   */
  async getWatchlist(watchlistId: string): Promise<LegendWatchlist> {
    const response = await this.client.get(`/watchlists/${watchlistId}`);
    return LegendWatchlistSchema.parse(response.data);
  }

  /**
   * Create new watchlist
   */
  async createWatchlist(data: Partial<LegendWatchlist>): Promise<LegendWatchlist> {
    const response = await this.client.post('/watchlists', data);
    return LegendWatchlistSchema.parse(response.data);
  }

  /**
   * Update watchlist
   */
  async updateWatchlist(watchlistId: string, data: Partial<LegendWatchlist>): Promise<LegendWatchlist> {
    const response = await this.client.put(`/watchlists/${watchlistId}`, data);
    return LegendWatchlistSchema.parse(response.data);
  }

  /**
   * Delete watchlist
   */
  async deleteWatchlist(watchlistId: string): Promise<void> {
    await this.client.delete(`/watchlists/${watchlistId}`);
  }

  /**
   * Create waterfall watchlist with advanced criteria
   */
  async createWaterfallWatchlist(
    name: string, 
    criteria: LegendWaterfallCriteria,
    maxSymbols: number = 50
  ): Promise<LegendWatchlist> {
    const response = await this.client.post('/watchlists/waterfall', {
      name,
      type: 'WATERFALL',
      criteria,
      maxSymbols,
      autoUpdate: true
    });
    return LegendWatchlistSchema.parse(response.data);
  }

  /**
   * Update waterfall criteria and regenerate
   */
  async updateWaterfallCriteria(
    watchlistId: string, 
    criteria: LegendWaterfallCriteria
  ): Promise<LegendWatchlist> {
    const response = await this.client.post(`/watchlists/${watchlistId}/waterfall/update`, {
      criteria,
      regenerate: true
    });
    return LegendWatchlistSchema.parse(response.data);
  }

  /**
   * Get analytics for symbol
   */
  async getSymbolAnalytics(symbol: string): Promise<LegendAnalytics> {
    const response = await this.client.get(`/analytics/${symbol}`);
    return LegendAnalyticsSchema.parse(response.data);
  }

  /**
   * Get analytics for multiple symbols
   */
  async getBulkAnalytics(symbols: string[]): Promise<LegendAnalytics[]> {
    const response = await this.client.post('/analytics/bulk', { symbols });
    return z.array(LegendAnalyticsSchema).parse(response.data);
  }

  /**
   * Get waterfall rankings for watchlist
   */
  async getWaterfallRankings(watchlistId: string): Promise<LegendAnalytics[]> {
    const response = await this.client.get(`/watchlists/${watchlistId}/waterfall/rankings`);
    return z.array(LegendAnalyticsSchema).parse(response.data);
  }

  /**
   * Screen stocks based on criteria
   */
  async screenStocks(criteria: LegendWaterfallCriteria, limit: number = 100): Promise<LegendAnalytics[]> {
    const response = await this.client.post('/screen', { criteria, limit });
    return z.array(LegendAnalyticsSchema).parse(response.data);
  }

  /**
   * Get top movers by criteria
   */
  async getTopMovers(
    type: 'GAINERS' | 'LOSERS' | 'VOLUME' | 'MOMENTUM', 
    limit: number = 20
  ): Promise<LegendAnalytics[]> {
    const response = await this.client.get(`/market/movers/${type.toLowerCase()}?limit=${limit}`);
    return z.array(LegendAnalyticsSchema).parse(response.data);
  }

  /**
   * Get sector performance
   */
  async getSectorPerformance(): Promise<Array<{
    sector: string;
    performance: number;
    topSymbols: string[];
  }>> {
    const response = await this.client.get('/market/sectors');
    return response.data;
  }

  /**
   * Add symbols to watchlist
   */
  async addSymbolsToWatchlist(watchlistId: string, symbols: string[]): Promise<void> {
    await this.client.post(`/watchlists/${watchlistId}/symbols`, { symbols });
  }

  /**
   * Remove symbols from watchlist
   */
  async removeSymbolsFromWatchlist(watchlistId: string, symbols: string[]): Promise<void> {
    await this.client.delete(`/watchlists/${watchlistId}/symbols`, { data: { symbols } });
  }

  /**
   * Get historical performance for watchlist
   */
  async getWatchlistPerformance(
    watchlistId: string, 
    startDate: string, 
    endDate: string
  ): Promise<Array<{
    date: string;
    totalReturn: number;
    volatility: number;
    value: number;
  }>> {
    const params = new URLSearchParams();
    params.append('startDate', startDate);
    params.append('endDate', endDate);
    
    const response = await this.client.get(`/watchlists/${watchlistId}/performance?${params}`);
    return response.data;
  }

  /**
   * Generate investment signals
   */
  async getInvestmentSignals(symbols: string[]): Promise<Array<{
    symbol: string;
    signal: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reasons: string[];
    targetPrice: number;
    stopLoss: number;
  }>> {
    const response = await this.client.post('/signals', { symbols });
    return response.data;
  }

  /**
   * Get portfolio optimization suggestions
   */
  async getPortfolioOptimization(
    currentHoldings: Array<{ symbol: string; weight: number }>,
    riskTolerance: 'LOW' | 'MEDIUM' | 'HIGH'
  ): Promise<{
    recommendedAllocation: Array<{ symbol: string; weight: number }>;
    expectedReturn: number;
    expectedRisk: number;
    sharpeRatio: number;
  }> {
    const response = await this.client.post('/portfolio/optimize', {
      currentHoldings,
      riskTolerance
    });
    return response.data;
  }

  /**
   * Test connection to Legend API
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
let legendClient: LegendClient | null = null;

export function getLegendClient(): LegendClient {
  if (!legendClient) {
    const config: LegendConfig = {
      apiKey: process.env.LEGEND_API_KEY || '',
    };

    if (!config.apiKey) {
      throw new Error('LEGEND_API_KEY environment variable is required');
    }

    legendClient = new LegendClient(config);
  }

  return legendClient;
}

export default LegendClient;
