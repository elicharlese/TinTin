import { z } from 'zod'

// Common validation schemas
export const idSchema = z.string().uuid('Invalid ID format')

export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

// Account schemas
export const accountTypeSchema = z.enum(['checking', 'savings', 'credit_card', 'investment', 'loan', 'cash', 'other'])

export const createAccountSchema = z.object({
  name: z.string().min(1).max(100),
  type: accountTypeSchema,
  initial_balance: z.number().default(0),
  currency: z.string().length(3).default('USD'),
  description: z.string().max(500).optional(),
})

export const updateAccountSchema = createAccountSchema.partial()

// Transaction schemas
export const transactionTypeSchema = z.enum(['income', 'expense', 'transfer'])

export const createTransactionSchema = z.object({
  account_id: idSchema,
  amount: z.number().min(0.01),
  description: z.string().min(1).max(500),
  category_id: idSchema.optional(),
  type: transactionTypeSchema,
  date: z.string().datetime().optional(),
  tags: z.array(z.string()).optional(),
  to_account_id: idSchema.optional(), // For transfers
})

export const updateTransactionSchema = createTransactionSchema.partial()

// Category schemas
export const categoryTypeSchema = z.enum(['income', 'expense'])

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: categoryTypeSchema,
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  icon: z.string().optional(),
  parent_id: idSchema.optional(),
})

export const updateCategorySchema = createCategorySchema.partial()

// Budget schemas
export const createBudgetSchema = z.object({
  category_id: idSchema,
  amount: z.number().min(0.01),
  period: z.enum(['weekly', 'monthly', 'yearly']),
  start_date: z.string().datetime(),
  end_date: z.string().datetime().optional(),
})

export const updateBudgetSchema = createBudgetSchema.partial()

// Goal schemas
export const goalTypeSchema = z.enum(['savings', 'debt_payoff', 'investment', 'emergency_fund', 'custom'])

export const createGoalSchema = z.object({
  name: z.string().min(1).max(100),
  type: goalTypeSchema,
  target_amount: z.number().min(0.01),
  current_amount: z.number().min(0).default(0),
  target_date: z.string().datetime().optional(),
  description: z.string().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
})

export const updateGoalSchema = createGoalSchema.partial()

// Investment schemas
export const investmentTypeSchema = z.enum(['stock', 'bond', 'etf', 'mutual_fund', 'crypto', 'real_estate', 'other'])

export const createInvestmentSchema = z.object({
  symbol: z.string().min(1).max(10),
  name: z.string().min(1).max(100),
  type: investmentTypeSchema,
  quantity: z.number().min(0.000001),
  purchase_price: z.number().min(0.01),
  purchase_date: z.string().datetime(),
  account_id: idSchema,
  notes: z.string().max(1000).optional(),
})

export const updateInvestmentSchema = createInvestmentSchema.partial()

export const investmentTransactionSchema = z.object({
  investment_id: idSchema,
  type: z.enum(['buy', 'sell']),
  quantity: z.number().min(0.000001),
  price: z.number().min(0.01),
  date: z.string().datetime(),
  fees: z.number().min(0).default(0),
  notes: z.string().max(500).optional(),
})

// Alert schemas
export const alertTypeSchema = z.enum(['budget_exceeded', 'goal_achieved', 'low_balance', 'unusual_spending', 'recurring_due'])

export const createAlertSchema = z.object({
  type: alertTypeSchema,
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(1000),
  user_id: idSchema,
  is_read: z.boolean().default(false),
  metadata: z.record(z.any()).optional(),
})

export const updateAlertSchema = createAlertSchema.partial()

// Report schemas
export const reportTypeSchema = z.enum(['income_expense', 'budget_performance', 'net_worth', 'cash_flow', 'investment_performance'])

export const createReportSchema = z.object({
  type: reportTypeSchema,
  title: z.string().min(1).max(200),
  start_date: z.string().datetime(),
  end_date: z.string().datetime(),
  filters: z.record(z.any()).optional(),
})

export const updateReportSchema = createReportSchema.partial()

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().min(1).max(50),
  last_name: z.string().min(1).max(50),
})

export const refreshTokenSchema = z.object({
  refresh_token: z.string(),
})

// Sanitization helper
export const sanitizeString = (str: string) => str.trim().replace(/[<>]/g, '')

// Type exports
export type CreateAccountInput = z.infer<typeof createAccountSchema>
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export type CreateBudgetInput = z.infer<typeof createBudgetSchema>
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>
export type CreateGoalInput = z.infer<typeof createGoalSchema>
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>
export type CreateInvestmentInput = z.infer<typeof createInvestmentSchema>
export type UpdateInvestmentInput = z.infer<typeof updateInvestmentSchema>
export type InvestmentTransactionInput = z.infer<typeof investmentTransactionSchema>
export type CreateAlertInput = z.infer<typeof createAlertSchema>
export type UpdateAlertInput = z.infer<typeof updateAlertSchema>
export type CreateReportInput = z.infer<typeof createReportSchema>
export type UpdateReportInput = z.infer<typeof updateReportSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>