import { z } from 'zod';
import * as cron from 'node-cron';
import * as schedule from 'node-schedule';
import { Decimal } from 'decimal.js';

// Automation Types
export const AutoBudgetRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['INCOME_BASED', 'EXPENSE_BASED', '50_30_20', 'CUSTOM']),
  isActive: z.boolean(),
  rules: z.object({
    incomePercentages: z.object({
      needs: z.number().min(0).max(100),
      wants: z.number().min(0).max(100),
      savings: z.number().min(0).max(100),
      investments: z.number().min(0).max(100)
    }).optional(),
    fixedAmounts: z.object({
      rent: z.number().optional(),
      utilities: z.number().optional(),
      groceries: z.number().optional(),
      transportation: z.number().optional(),
      entertainment: z.number().optional(),
      savings: z.number().optional()
    }).optional(),
    expenseCategories: z.array(z.object({
      category: z.string(),
      maxAmount: z.number(),
      type: z.enum(['FIXED', 'PERCENTAGE', 'VARIABLE'])
    })).optional()
  }),
  schedule: z.object({
    frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY']),
    dayOfWeek: z.number().min(0).max(6).optional(),
    dayOfMonth: z.number().min(1).max(31).optional(),
    lastRun: z.string().datetime().optional(),
    nextRun: z.string().datetime().optional()
  }),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const PortfolioPreferenceSchema = z.object({
  id: z.string(),
  name: z.string(),
  riskTolerance: z.enum(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE', 'VERY_AGGRESSIVE']),
  investmentStyle: z.enum(['VALUE', 'GROWTH', 'BALANCED', 'INCOME', 'ESG']),
  timeHorizon: z.enum(['SHORT', 'MEDIUM', 'LONG']), // <2 years, 2-10 years, >10 years
  targetAllocation: z.object({
    stocks: z.number().min(0).max(100),
    bonds: z.number().min(0).max(100),
    realEstate: z.number().min(0).max(100),
    commodities: z.number().min(0).max(100),
    crypto: z.number().min(0).max(100),
    cash: z.number().min(0).max(100)
  }),
  sectorPreferences: z.array(z.object({
    sector: z.string(),
    weight: z.number().min(0).max(100),
    preference: z.enum(['OVERWEIGHT', 'UNDERWEIGHT', 'NEUTRAL', 'EXCLUDE'])
  })),
  rebalanceSettings: z.object({
    frequency: z.enum(['MONTHLY', 'QUARTERLY', 'SEMIANNUALLY', 'ANNUALLY']),
    threshold: z.number().min(1).max(20), // Percentage drift before rebalancing
    autoRebalance: z.boolean()
  }),
  constraints: z.object({
    maxPositionSize: z.number().min(1).max(50), // Max % in single position
    minDiversification: z.number().min(5).max(50), // Min number of positions
    excludeSymbols: z.array(z.string()),
    requireESG: z.boolean(),
    dividendFocus: z.boolean()
  }),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const AutoInvestmentRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['DOLLAR_COST_AVERAGE', 'THRESHOLD_BASED', 'SIGNAL_BASED', 'REBALANCE']),
  isActive: z.boolean(),
  sourceAccount: z.string(), // Account ID to pull funds from
  targetAccount: z.string(), // Account ID to invest in
  rules: z.object({
    dollarCostAverage: z.object({
      amount: z.number(),
      frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY']),
      symbols: z.array(z.string()),
      weights: z.array(z.number()) // Must sum to 100
    }).optional(),
    thresholdBased: z.object({
      cashThreshold: z.number(), // Invest when cash balance exceeds this
      investPercentage: z.number(), // % of excess cash to invest
      symbols: z.array(z.string()),
      weights: z.array(z.number())
    }).optional(),
    signalBased: z.object({
      signals: z.array(z.enum(['RSI_OVERSOLD', 'MACD_BULLISH', 'PRICE_DROP', 'VOLUME_SPIKE'])),
      symbols: z.array(z.string()),
      maxInvestment: z.number(), // Max amount per signal
      cooldownPeriod: z.number() // Hours between investments
    }).optional(),
    rebalance: z.object({
      portfolioId: z.string(),
      maxDeviation: z.number(), // % deviation from target before rebalance
      minTradeSize: z.number() // Minimum $ amount to trade
    }).optional()
  }),
  schedule: z.object({
    frequency: z.enum(['CONTINUOUS', 'DAILY', 'WEEKLY', 'MONTHLY']),
    time: z.string().optional(), // HH:MM format
    timezone: z.string().optional(),
    lastRun: z.string().datetime().optional(),
    nextRun: z.string().datetime().optional()
  }),
  limits: z.object({
    maxDailyInvestment: z.number(),
    maxMonthlyInvestment: z.number(),
    emergencyReserve: z.number() // Always keep this much cash
  }),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type AutoBudgetRule = z.infer<typeof AutoBudgetRuleSchema>;
export type PortfolioPreference = z.infer<typeof PortfolioPreferenceSchema>;
export type AutoInvestmentRule = z.infer<typeof AutoInvestmentRuleSchema>;

export class AutomationEngine {
  private budgetRules: Map<string, AutoBudgetRule> = new Map();
  private portfolioPreferences: Map<string, PortfolioPreference> = new Map();
  private investmentRules: Map<string, AutoInvestmentRule> = new Map();
  private scheduledJobs: Map<string, any> = new Map(); // Store cron jobs
  private isRunning: boolean = false;

  constructor() {
    this.loadRules();
    this.startScheduler();
  }

  private async loadRules(): Promise<void> {
    // In production, these would be loaded from database
    // For now, we'll use example rules
    console.log('[Automation] Loading automation rules...');
  }

  private startScheduler(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('[Automation] Starting automation scheduler...');
    
    // Check for due tasks every minute
    cron.schedule('* * * * *', () => {
      this.checkDueTasks();
    });
  }

  private async checkDueTasks(): Promise<void> {
    const now = new Date();
    
    // Check budget rules
    for (const rule of this.budgetRules.values()) {
      if (rule.isActive && this.isTaskDue(rule.schedule.nextRun, now)) {
        await this.executeBudgetRule(rule);
      }
    }
    
    // Check investment rules
    for (const rule of this.investmentRules.values()) {
      if (rule.isActive && this.isTaskDue(rule.schedule.nextRun, now)) {
        await this.executeInvestmentRule(rule);
      }
    }
  }

  private isTaskDue(nextRun: string | undefined, now: Date): boolean {
    if (!nextRun) return false;
    return new Date(nextRun) <= now;
  }

  /**
   * Budget Automation
   */
  async createBudgetRule(rule: Omit<AutoBudgetRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<AutoBudgetRule> {
    const budgetRule: AutoBudgetRule = {
      ...rule,
      id: `budget_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Calculate next run time
    budgetRule.schedule.nextRun = this.calculateNextRun(budgetRule.schedule);
    
    this.budgetRules.set(budgetRule.id, budgetRule);
    return budgetRule;
  }

  async executeBudgetRule(rule: AutoBudgetRule): Promise<void> {
    console.log(`[Automation] Executing budget rule: ${rule.name}`);
    
    try {
      // Get user's recent income
      const monthlyIncome = await this.getMonthlyIncome();
      
      if (rule.type === '50_30_20') {
        await this.apply50_30_20Rule(monthlyIncome);
      } else if (rule.type === 'INCOME_BASED' && rule.rules.incomePercentages) {
        await this.applyIncomeBasedBudget(monthlyIncome, rule.rules.incomePercentages);
      } else if (rule.type === 'CUSTOM' && rule.rules.expenseCategories) {
        await this.applyCustomBudget(rule.rules.expenseCategories);
      }
      
      // Update next run time
      rule.schedule.lastRun = new Date().toISOString();
      rule.schedule.nextRun = this.calculateNextRun(rule.schedule);
      rule.updatedAt = new Date().toISOString();
      
      this.budgetRules.set(rule.id, rule);
      
    } catch (error) {
      console.error(`[Automation] Failed to execute budget rule ${rule.name}:`, error);
    }
  }

  private async getMonthlyIncome(): Promise<number> {
    // This would integrate with transaction data to calculate monthly income
    // For now, return a mock value
    return 5000;
  }

  private async apply50_30_20Rule(income: number): Promise<void> {
    const needs = new Decimal(income).mul(0.5).toNumber();
    const wants = new Decimal(income).mul(0.3).toNumber();
    const savings = new Decimal(income).mul(0.2).toNumber();
    
    console.log(`[Automation] 50/30/20 Budget - Needs: $${needs}, Wants: $${wants}, Savings: $${savings}`);
    
    // Create/update budget categories
    await this.updateBudgetCategory('needs', needs);
    await this.updateBudgetCategory('wants', wants);
    await this.updateBudgetCategory('savings', savings);
  }

  private async applyIncomeBasedBudget(
    income: number, 
    percentages: { needs: number; wants: number; savings: number; investments: number }
  ): Promise<void> {
    const needs = new Decimal(income).mul(percentages.needs / 100).toNumber();
    const wants = new Decimal(income).mul(percentages.wants / 100).toNumber();
    const savings = new Decimal(income).mul(percentages.savings / 100).toNumber();
    const investments = new Decimal(income).mul(percentages.investments / 100).toNumber();
    
    await this.updateBudgetCategory('needs', needs);
    await this.updateBudgetCategory('wants', wants);
    await this.updateBudgetCategory('savings', savings);
    await this.updateBudgetCategory('investments', investments);
  }

  private async applyCustomBudget(categories: Array<{ category: string; maxAmount: number; type: string }>): Promise<void> {
    for (const category of categories) {
      await this.updateBudgetCategory(category.category, category.maxAmount);
    }
  }

  private async updateBudgetCategory(category: string, amount: number): Promise<void> {
    // This would update the budget in the database
    console.log(`[Automation] Updated budget category ${category}: $${amount}`);
  }

  /**
   * Portfolio Preferences
   */
  async createPortfolioPreference(preference: Omit<PortfolioPreference, 'id' | 'createdAt' | 'updatedAt'>): Promise<PortfolioPreference> {
    const portfolioPreference: PortfolioPreference = {
      ...preference,
      id: `portfolio_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.portfolioPreferences.set(portfolioPreference.id, portfolioPreference);
    return portfolioPreference;
  }

  async checkPortfolioRebalancing(): Promise<void> {
    for (const preference of this.portfolioPreferences.values()) {
      if (preference.isActive && preference.rebalanceSettings.autoRebalance) {
        await this.evaluateRebalancing(preference);
      }
    }
  }

  private async evaluateRebalancing(preference: PortfolioPreference): Promise<void> {
    console.log(`[Automation] Evaluating rebalancing for portfolio: ${preference.name}`);
    
    // Get current portfolio allocation
    const currentAllocation = await this.getCurrentPortfolioAllocation();
    const targetAllocation = preference.targetAllocation;
    
    // Check if rebalancing is needed
    const deviations = this.calculateDeviations(currentAllocation, targetAllocation);
    const maxDeviation = Math.max(...Object.values(deviations).map(Math.abs));
    
    if (maxDeviation > preference.rebalanceSettings.threshold) {
      console.log(`[Automation] Rebalancing needed. Max deviation: ${maxDeviation.toFixed(2)}%`);
      await this.executeRebalancing(preference, deviations);
    }
  }

  private async getCurrentPortfolioAllocation(): Promise<Record<string, number>> {
    // This would get actual portfolio data
    return {
      stocks: 65,
      bonds: 25,
      realEstate: 8,
      commodities: 2,
      crypto: 0,
      cash: 0
    };
  }

  private calculateDeviations(current: Record<string, number>, target: Record<string, number>): Record<string, number> {
    const deviations: Record<string, number> = {};
    
    Object.keys(target).forEach(asset => {
      deviations[asset] = (current[asset] || 0) - target[asset];
    });
    
    return deviations;
  }

  private async executeRebalancing(preference: PortfolioPreference, deviations: Record<string, number>): Promise<void> {
    // Execute trades to rebalance portfolio
    console.log(`[Automation] Executing rebalancing trades for ${preference.name}`);
    // Implementation would go here
  }

  /**
   * Auto Investment Rules
   */
  async createInvestmentRule(rule: Omit<AutoInvestmentRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<AutoInvestmentRule> {
    const investmentRule: AutoInvestmentRule = {
      ...rule,
      id: `investment_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Calculate next run time
    investmentRule.schedule.nextRun = this.calculateNextRun(investmentRule.schedule);
    
    this.investmentRules.set(investmentRule.id, investmentRule);
    return investmentRule;
  }

  async executeInvestmentRule(rule: AutoInvestmentRule): Promise<void> {
    console.log(`[Automation] Executing investment rule: ${rule.name}`);
    
    try {
      if (rule.type === 'DOLLAR_COST_AVERAGE' && rule.rules.dollarCostAverage) {
        await this.executeDollarCostAveraging(rule);
      } else if (rule.type === 'THRESHOLD_BASED' && rule.rules.thresholdBased) {
        await this.executeThresholdBasedInvestment(rule);
      } else if (rule.type === 'SIGNAL_BASED' && rule.rules.signalBased) {
        await this.executeSignalBasedInvestment(rule);
      }
      
      // Update next run time
      rule.schedule.lastRun = new Date().toISOString();
      rule.schedule.nextRun = this.calculateNextRun(rule.schedule);
      rule.updatedAt = new Date().toISOString();
      
      this.investmentRules.set(rule.id, rule);
      
    } catch (error) {
      console.error(`[Automation] Failed to execute investment rule ${rule.name}:`, error);
    }
  }

  private async executeDollarCostAveraging(rule: AutoInvestmentRule): Promise<void> {
    const dca = rule.rules.dollarCostAverage!;
    const availableCash = await this.getAccountBalance(rule.sourceAccount);
    
    if (availableCash < dca.amount) {
      console.log(`[Automation] Insufficient funds for DCA. Available: $${availableCash}, Required: $${dca.amount}`);
      return;
    }
    
    // Check daily/monthly limits
    if (!(await this.checkInvestmentLimits(rule, dca.amount))) {
      return;
    }
    
    // Execute investments based on weights
    for (let i = 0; i < dca.symbols.length; i++) {
      const symbol = dca.symbols[i];
      const weight = dca.weights[i] / 100;
      const investmentAmount = new Decimal(dca.amount).mul(weight).toNumber();
      
      await this.executeInvestment(rule.targetAccount, symbol, investmentAmount);
    }
  }

  private async executeThresholdBasedInvestment(rule: AutoInvestmentRule): Promise<void> {
    const threshold = rule.rules.thresholdBased!;
    const availableCash = await this.getAccountBalance(rule.sourceAccount);
    
    if (availableCash > threshold.cashThreshold) {
      const excessCash = availableCash - threshold.cashThreshold;
      const investmentAmount = new Decimal(excessCash).mul(threshold.investPercentage / 100).toNumber();
      
      if (await this.checkInvestmentLimits(rule, investmentAmount)) {
        // Execute investments based on weights
        for (let i = 0; i < threshold.symbols.length; i++) {
          const symbol = threshold.symbols[i];
          const weight = threshold.weights[i] / 100;
          const symbolAmount = new Decimal(investmentAmount).mul(weight).toNumber();
          
          await this.executeInvestment(rule.targetAccount, symbol, symbolAmount);
        }
      }
    }
  }

  private async executeSignalBasedInvestment(rule: AutoInvestmentRule): Promise<void> {
    const signalBased = rule.rules.signalBased!;
    
    // Check for investment signals
    for (const symbol of signalBased.symbols) {
      const signals = await this.checkInvestmentSignals(symbol, signalBased.signals);
      
      if (signals.length > 0) {
        const investmentAmount = Math.min(signalBased.maxInvestment, await this.getAccountBalance(rule.sourceAccount));
        
        if (await this.checkInvestmentLimits(rule, investmentAmount) && await this.checkCooldownPeriod(rule, signalBased.cooldownPeriod)) {
          await this.executeInvestment(rule.targetAccount, symbol, investmentAmount);
        }
      }
    }
  }

  private async getAccountBalance(accountId: string): Promise<number> {
    // This would get actual account balance
    return 10000; // Mock value
  }

  private async checkInvestmentLimits(rule: AutoInvestmentRule, amount: number): Promise<boolean> {
    // Check against daily/monthly limits
    const todayInvestments = await this.getTodayInvestments(rule.id);
    const monthInvestments = await this.getMonthInvestments(rule.id);
    
    if (todayInvestments + amount > rule.limits.maxDailyInvestment) {
      console.log(`[Automation] Daily investment limit exceeded for rule ${rule.name}`);
      return false;
    }
    
    if (monthInvestments + amount > rule.limits.maxMonthlyInvestment) {
      console.log(`[Automation] Monthly investment limit exceeded for rule ${rule.name}`);
      return false;
    }
    
    return true;
  }

  private async getTodayInvestments(ruleId: string): Promise<number> {
    // Query today's investments for this rule
    return 0; // Mock value
  }

  private async getMonthInvestments(ruleId: string): Promise<number> {
    // Query this month's investments for this rule
    return 0; // Mock value
  }

  private async checkInvestmentSignals(symbol: string, signals: string[]): Promise<string[]> {
    // This would check actual market signals
    const activeSignals: string[] = [];
    
    // Mock signal detection
    if (Math.random() > 0.8) {
      activeSignals.push('RSI_OVERSOLD');
    }
    
    return activeSignals;
  }

  private async checkCooldownPeriod(rule: AutoInvestmentRule, cooldownHours: number): Promise<boolean> {
    const lastRun = rule.schedule.lastRun;
    if (!lastRun) return true;
    
    const cooldownMs = cooldownHours * 60 * 60 * 1000;
    const timeSinceLastRun = Date.now() - new Date(lastRun).getTime();
    
    return timeSinceLastRun >= cooldownMs;
  }

  private async executeInvestment(accountId: string, symbol: string, amount: number): Promise<void> {
    console.log(`[Automation] Executing investment: $${amount} in ${symbol} for account ${accountId}`);
    // This would execute actual trades
  }

  private calculateNextRun(schedule: { frequency: string; time?: string; timezone?: string }): string {
    const now = new Date();
    let nextRun = new Date(now);
    
    switch (schedule.frequency) {
      case 'DAILY':
        nextRun.setDate(nextRun.getDate() + 1);
        break;
      case 'WEEKLY':
        nextRun.setDate(nextRun.getDate() + 7);
        break;
      case 'MONTHLY':
        nextRun.setMonth(nextRun.getMonth() + 1);
        break;
      default:
        nextRun.setDate(nextRun.getDate() + 1);
    }
    
    if (schedule.time) {
      const [hours, minutes] = schedule.time.split(':');
      nextRun.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    
    return nextRun.toISOString();
  }

  /**
   * Management Methods
   */
  getBudgetRules(): AutoBudgetRule[] {
    return Array.from(this.budgetRules.values());
  }

  deleteBudgetRule(id: string): boolean {
    return this.budgetRules.delete(id);
  }

  getPortfolioPreferences(): PortfolioPreference[] {
    return Array.from(this.portfolioPreferences.values());
  }

  getInvestmentRules(): AutoInvestmentRule[] {
    return Array.from(this.investmentRules.values());
  }

  async pauseRule(ruleId: string): Promise<void> {
    // Find and pause the rule
    if (this.budgetRules.has(ruleId)) {
      const rule = this.budgetRules.get(ruleId)!;
      rule.isActive = false;
      this.budgetRules.set(ruleId, rule);
    } else if (this.investmentRules.has(ruleId)) {
      const rule = this.investmentRules.get(ruleId)!;
      rule.isActive = false;
      this.investmentRules.set(ruleId, rule);
    }
  }

  async resumeRule(ruleId: string): Promise<void> {
    // Find and resume the rule
    if (this.budgetRules.has(ruleId)) {
      const rule = this.budgetRules.get(ruleId)!;
      rule.isActive = true;
      rule.schedule.nextRun = this.calculateNextRun(rule.schedule);
      this.budgetRules.set(ruleId, rule);
    } else if (this.investmentRules.has(ruleId)) {
      const rule = this.investmentRules.get(ruleId)!;
      rule.isActive = true;
      rule.schedule.nextRun = this.calculateNextRun(rule.schedule);
      this.investmentRules.set(ruleId, rule);
    }
  }

  stop(): void {
    this.isRunning = false;
    // Clear all scheduled jobs
    for (const job of this.scheduledJobs.values()) {
      if (job && job.destroy) {
        job.destroy();
      }
    }
    this.scheduledJobs.clear();
    console.log('[Automation] Automation engine stopped');
  }
}

// Singleton instance
let automationEngine: AutomationEngine | null = null;

export function getAutomationEngine(): AutomationEngine {
  if (!automationEngine) {
    automationEngine = new AutomationEngine();
  }
  return automationEngine;
}

export default AutomationEngine;
