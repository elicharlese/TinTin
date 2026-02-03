import { NextRequest, NextResponse } from "next/server"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

// API Response schema
const MonthlyBudgetResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    income: z.number(),
    expense: z.number(), 
    margin: z.object({
      expected: z.number(),
      actual: z.number(),
    }),
    trend: z.object({
      income: z.object({
        value: z.number(),
        label: z.string(),
      }),
      expense: z.object({
        value: z.number(),
        label: z.string(),
      }),
    }),
  }),
  error: z.string().optional(),
})

const buildDemoMonthlyResponse = () => ({
  success: true,
  data: {
    income: 0,
    expense: 0,
    margin: {
      expected: 0,
      actual: 0,
    },
    trend: {
      income: {
        value: 0,
        label: "vs last month",
      },
      expense: {
        value: 0,
        label: "vs last month",
      },
    },
  },
})

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    if (!user) {
      return NextResponse.json(buildDemoMonthlyResponse())
    }

    const now = new Date()
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    
    // Get last month for trend calculation
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    // Get this month's transactions
    const { data: thisMonthTransactions, error: thisMonthError } = await supabaseAdmin()
      .from('transactions')
      .select('amount, type')
      .eq('user_id', user.id)
      .gte('date', thisMonth.toISOString())
      .lt('date', nextMonth.toISOString())

    if (thisMonthError) {
      console.error("Error fetching this month's transactions:", thisMonthError)
      return NextResponse.json(
        { success: false, error: "Failed to fetch monthly data" },
        { status: 500 }
      )
    }

    // Get last month's transactions for trend
    const { data: lastMonthTransactions, error: lastMonthError } = await supabaseAdmin()
      .from('transactions')
      .select('amount, type')
      .eq('user_id', user.id)
      .gte('date', lastMonth.toISOString())
      .lt('date', thisMonth.toISOString())

    if (lastMonthError) {
      console.error("Error fetching last month's transactions:", lastMonthError)
    }

    // Get monthly budgets for expected margin calculation
    const { data: budgets, error: budgetsError } = await supabaseAdmin()
      .from('budgets')
      .select('amount, category_id')
      .eq('user_id', user.id)
      .eq('period', 'monthly')

    if (budgetsError) {
      console.error("Error fetching budgets:", budgetsError)
    }

    // Calculate this month's totals (using amount: positive for income, negative for expense)
    const thisMonthIncome = (thisMonthTransactions as any[])
      ?.filter(t => t.amount > 0)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 0

    const thisMonthExpense = (thisMonthTransactions as any[])
      ?.filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount) || 0), 0) || 0

    // Calculate last month's totals for trend
    const lastMonthIncome = (lastMonthTransactions as any[])
      ?.filter(t => t.amount > 0)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 0

    const lastMonthExpense = (lastMonthTransactions as any[])
      ?.filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount) || 0), 0) || 0

    // Calculate expected margin (total budget amounts)
    const expectedExpense = (budgets as any[])?.reduce((sum, budget) => sum + (Number(budget.amount) || 0), 0) || 0
    const expectedMargin = thisMonthIncome - expectedExpense
    const actualMargin = thisMonthIncome - thisMonthExpense

    // Calculate trends (percentage change from last month)
    const incomeTrend = lastMonthIncome === 0 
      ? (thisMonthIncome > 0 ? 100 : 0)
      : ((thisMonthIncome - lastMonthIncome) / lastMonthIncome) * 100

    const expenseTrend = lastMonthExpense === 0
      ? (thisMonthExpense > 0 ? 100 : 0)  
      : ((thisMonthExpense - lastMonthExpense) / lastMonthExpense) * 100

    const responseData = {
      success: true,
      data: {
        income: thisMonthIncome,
        expense: thisMonthExpense,
        margin: {
          expected: expectedMargin,
          actual: actualMargin,
        },
        trend: {
          income: {
            value: incomeTrend,
            label: "vs last month",
          },
          expense: {
            value: expenseTrend,
            label: "vs last month",
          },
        },
      },
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error("Monthly budget API error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
