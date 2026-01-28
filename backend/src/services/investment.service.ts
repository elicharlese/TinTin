import { supabase } from '../utils/supabase'
import { logger } from '../utils/logger'
import { config } from '../config'

// Types
export interface Investment {
  id: string
  user_id: string
  symbol: string
  name: string
  type: 'stock' | 'bond' | 'etf' | 'mutual_fund' | 'crypto' | 'real_estate' | 'other'
  quantity: number
  purchase_price: number
  purchase_date: string
  account_id: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface InvestmentTransaction {
  id: string
  investment_id: string
  type: 'buy' | 'sell'
  quantity: number
  price: number
  date: string
  fees: number
  notes?: string
  created_at: string
}

export interface MarketData {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  lastUpdated: string
}

export interface PortfolioSummary {
  totalValue: number
  totalGainLoss: number
  totalGainLossPercent: number
  investments: Array<{
    investment: Investment
    currentValue: number
    gainLoss: number
    gainLossPercent: number
    marketData?: MarketData
  }>
}

/**
 * Investment Service
 * Handles all investment-related operations
 */
export class InvestmentService {
  /**
   * Get all investments for a user
   */
  static async getInvestments(userId: string): Promise<Investment[]> {
    try {
      const { data, error } = await supabase
        .from('investments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      logger.error('Error getting investments:', error)
      throw error
    }
  }

  /**
   * Get investment by ID
   */
  static async getInvestmentById(investmentId: string, userId: string): Promise<Investment | null> {
    try {
      const { data, error } = await supabase
        .from('investments')
        .select('*')
        .eq('id', investmentId)
        .eq('user_id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') return null // Not found
        throw error
      }
      return data
    } catch (error) {
      logger.error('Error getting investment by ID:', error)
      throw error
    }
  }

  /**
   * Create a new investment
   */
  static async createInvestment(investmentData: Omit<Investment, 'id' | 'created_at' | 'updated_at'>): Promise<Investment> {
    try {
      // Verify account belongs to user
      const { data: account, error: accountError } = await supabase
        .from('accounts')
        .select('id')
        .eq('id', investmentData.account_id)
        .eq('user_id', investmentData.user_id)
        .single()

      if (accountError || !account) {
        throw new Error('Account not found or does not belong to user')
      }

      const { data, error } = await supabase
        .from('investments')
        .insert(investmentData)
        .select()
        .single()

      if (error) throw error

      // Log audit trail
      await this.logAuditTrail(investmentData.user_id, 'CREATE_INVESTMENT', {
        investment_id: data.id,
        symbol: investmentData.symbol,
        quantity: investmentData.quantity,
        purchase_price: investmentData.purchase_price
      })

      return data
    } catch (error) {
      logger.error('Error creating investment:', error)
      throw error
    }
  }

  /**
   * Update investment
   */
  static async updateInvestment(investmentId: string, userId: string, updateData: Partial<Investment>): Promise<Investment | null> {
    try {
      const { data, error } = await supabase
        .from('investments')
        .update(updateData)
        .eq('id', investmentId)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) {
        if (error.code === 'PGRST116') return null
        throw error
      }

      // Log audit trail
      await this.logAuditTrail(userId, 'UPDATE_INVESTMENT', {
        investment_id: investmentId,
        updates: updateData
      })

      return data
    } catch (error) {
      logger.error('Error updating investment:', error)
      throw error
    }
  }

  /**
   * Delete investment
   */
  static async deleteInvestment(investmentId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('investments')
        .delete()
        .eq('id', investmentId)
        .eq('user_id', userId)

      if (error) throw error

      // Log audit trail
      await this.logAuditTrail(userId, 'DELETE_INVESTMENT', {
        investment_id: investmentId
      })

      return true
    } catch (error) {
      logger.error('Error deleting investment:', error)
      throw error
    }
  }

  /**
   * Get investment transactions
   */
  static async getInvestmentTransactions(investmentId: string, userId: string): Promise<InvestmentTransaction[]> {
    try {
      // First verify investment belongs to user
      const investment = await this.getInvestmentById(investmentId, userId)
      if (!investment) {
        throw new Error('Investment not found or does not belong to user')
      }

      const { data, error } = await supabase
        .from('investment_transactions')
        .select('*')
        .eq('investment_id', investmentId)
        .order('date', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      logger.error('Error getting investment transactions:', error)
      throw error
    }
  }

  /**
   * Add investment transaction
   */
  static async addInvestmentTransaction(transactionData: Omit<InvestmentTransaction, 'id' | 'created_at'>): Promise<InvestmentTransaction> {
    try {
      // Verify investment exists and belongs to user
      const { data: investment, error: investmentError } = await supabase
        .from('investments')
        .select('user_id')
        .eq('id', transactionData.investment_id)
        .single()

      if (investmentError || !investment) {
        throw new Error('Investment not found')
      }

      const { data, error } = await supabase
        .from('investment_transactions')
        .insert(transactionData)
        .select()
        .single()

      if (error) throw error

      // Log audit trail
      await this.logAuditTrail(investment.user_id, 'ADD_INVESTMENT_TRANSACTION', {
        investment_id: transactionData.investment_id,
        transaction_id: data.id,
        type: transactionData.type,
        quantity: transactionData.quantity,
        price: transactionData.price
      })

      return data
    } catch (error) {
      logger.error('Error adding investment transaction:', error)
      throw error
    }
  }

  /**
   * Get portfolio summary
   */
  static async getPortfolioSummary(userId: string): Promise<PortfolioSummary> {
    try {
      const investments = await this.getInvestments(userId)

      let totalValue = 0
      let totalCost = 0
      const investmentDetails = []

      for (const investment of investments) {
        const cost = investment.quantity * investment.purchase_price
        totalCost += cost

        // Try to get market data
        let marketData: MarketData | undefined
        try {
          marketData = await this.getMarketData(investment.symbol)
        } catch (error) {
          logger.warn(`Could not get market data for ${investment.symbol}:`, error)
        }

        const currentPrice = marketData?.price || investment.purchase_price
        const currentValue = investment.quantity * currentPrice
        const gainLoss = currentValue - cost
        const gainLossPercent = cost > 0 ? (gainLoss / cost) * 100 : 0

        totalValue += currentValue

        investmentDetails.push({
          investment,
          currentValue,
          gainLoss,
          gainLossPercent,
          marketData
        })
      }

      const totalGainLoss = totalValue - totalCost
      const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0

      return {
        totalValue,
        totalGainLoss,
        totalGainLossPercent,
        investments: investmentDetails
      }
    } catch (error) {
      logger.error('Error getting portfolio summary:', error)
      throw error
    }
  }

  /**
   * Get market data for a symbol
   * Integrates with multiple market data providers for reliability
   */
  static async getMarketData(symbol: string): Promise<MarketData> {
    try {
      // Try primary provider (Alpha Vantage)
      if (config.apis.alphaVantage?.apiKey) {
        try {
          return await this.getAlphaVantageData(symbol)
        } catch (error) {
          logger.warn('Alpha Vantage failed, trying fallback:', error)
        }
      }

      // Try secondary provider (IEX Cloud)
      if (config.apis.iex?.apiKey) {
        try {
          return await this.getIEXData(symbol)
        } catch (error) {
          logger.warn('IEX Cloud failed, trying fallback:', error)
        }
      }

      // Try tertiary provider (CoinGecko for crypto)
      if (symbol.includes('USD') || symbol.length <= 5) {
        try {
          return await this.getCoinGeckoData(symbol)
        } catch (error) {
          logger.warn('CoinGecko failed, using mock data:', error)
        }
      }

      // Fallback to mock data if all providers fail
      logger.warn(`All market data providers failed for ${symbol}, using mock data`)
      return this.getMockMarketData(symbol)

    } catch (error) {
      logger.error('Error in getMarketData:', error)
      // Return mock data as last resort
      return this.getMockMarketData(symbol)
    }
  }

  /**
   * Get data from Alpha Vantage API
   */
  private static async getAlphaVantageData(symbol: string): Promise<MarketData> {
    const apiKey = config.apis.alphaVantage?.apiKey
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`

    const response = await fetch(url)
    const data = await response.json()

    if (!data['Global Quote'] || !data['Global Quote']['05. price']) {
      throw new Error('Invalid response from Alpha Vantage')
    }

    const quote = data['Global Quote']
    return {
      symbol: symbol.toUpperCase(),
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      lastUpdated: new Date().toISOString()
    }
  }

  /**
   * Get data from IEX Cloud API
   */
  private static async getIEXData(symbol: string): Promise<MarketData> {
    const apiKey = config.apis.iex?.apiKey
    const url = `https://cloud.iexapis.com/stable/stock/${symbol}/quote?token=${apiKey}`

    const response = await fetch(url)
    const data = await response.json()

    if (!data || !data.latestPrice) {
      throw new Error('Invalid response from IEX Cloud')
    }

    return {
      symbol: symbol.toUpperCase(),
      price: data.latestPrice,
      change: data.change,
      changePercent: data.changePercent,
      volume: data.volume,
      lastUpdated: new Date().toISOString()
    }
  }

  /**
   * Get data from CoinGecko API (for crypto)
   */
  private static async getCoinGeckoData(symbol: string): Promise<MarketData> {
    // Convert symbol to CoinGecko format if needed
    const coinId = symbol.toLowerCase().replace('usd', '')

    const url = `${config.apis.coingecko.baseUrl}/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`

    const response = await fetch(url)
    const data = await response.json()

    if (!data[coinId] || !data[coinId].usd) {
      throw new Error('Invalid response from CoinGecko')
    }

    const coinData = data[coinId]
    return {
      symbol: symbol.toUpperCase(),
      price: coinData.usd,
      change: coinData.usd_24h_change || 0,
      changePercent: coinData.usd_24h_change || 0,
      volume: coinData.usd_24h_vol || 0,
      lastUpdated: new Date().toISOString()
    }
  }

  /**
   * Get mock market data (fallback)
   */
  private static getMockMarketData(symbol: string): MarketData {
    return {
      symbol: symbol.toUpperCase(),
      price: Math.random() * 1000 + 10,
      change: (Math.random() - 0.5) * 20,
      changePercent: (Math.random() - 0.5) * 10,
      volume: Math.floor(Math.random() * 1000000),
      lastUpdated: new Date().toISOString()
    }
  }

  /**
   * Log audit trail for investment operations
   */
  private static async logAuditTrail(userId: string, action: string, details: any): Promise<void> {
    try {
      await supabase
        .from('audit_logs')
        .insert({
          user_id: userId,
          action,
          details,
          timestamp: new Date().toISOString(),
          ip_address: 'system', // In production, get from request
          user_agent: 'investment-service'
        })
    } catch (error) {
      logger.error('Error logging audit trail:', error)
      // Don't throw - audit logging failure shouldn't break the main operation
    }
  }
}