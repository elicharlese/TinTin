import { NextRequest, NextResponse } from "next/server"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

// API Response schema
const TodayBudgetResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    income: z.number(),
    expense: z.number(), 
    total: z.number(),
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

const buildDemoTodayResponse = () => ({
  success: true,
  data: {
    income: 0,
    expense: 0,
    total: 0,
    trend: {
      income: {
        value: 0,
        label: "vs yesterday",
      },
      expense: {
        value: 0,
        label: "vs yesterday",
      },
    },
  },
})

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)
    if (!user) {
      return NextResponse.json(buildDemoTodayResponse())
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get yesterday for trend calculation
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    // Get today's transactions
    const { data: todayTransactions, error: todayError } = await supabaseAdmin()
      .from('transactions')
      .select('amount, type')
      .eq('user_id', user.id)
      .gte('date', today.toISOString())
      .lt('date', tomorrow.toISOString())

    if (todayError) {
      console.error("Error fetching today's transactions:", todayError)
      return NextResponse.json(
        { success: false, error: "Failed to fetch today's data" },
        { status: 500 }
      )
    }

    // Get yesterday's transactions for trend
    const { data: yesterdayTransactions, error: yesterdayError } = await supabaseAdmin()
      .from('transactions')
      .select('amount, type')
      .eq('user_id', user.id)
      .gte('date', yesterday.toISOString())
      .lt('date', today.toISOString())

    if (yesterdayError) {
      console.error("Error fetching yesterday's transactions:", yesterdayError)
    }

    // Calculate today's totals
    const todayIncome = (todayTransactions as any[])
      ?.filter(t => t.amount > 0)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 0

    const todayExpense = (todayTransactions as any[])
      ?.filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount) || 0), 0) || 0

    const todayTotal = todayIncome - todayExpense

    // Calculate yesterday's totals for trend
    const yesterdayIncome = (yesterdayTransactions as any[])
      ?.filter(t => t.amount > 0)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 0

    const yesterdayExpense = (yesterdayTransactions as any[])
      ?.filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount) || 0), 0) || 0

    // Calculate trends (percentage change from yesterday)
    const incomeTrend = yesterdayIncome === 0 
      ? (todayIncome > 0 ? 100 : 0)
      : ((todayIncome - yesterdayIncome) / yesterdayIncome) * 100

    const expenseTrend = yesterdayExpense === 0
      ? (todayExpense > 0 ? 100 : 0)  
      : ((todayExpense - yesterdayExpense) / yesterdayExpense) * 100

    const responseData = {
      success: true,
      data: {
        income: todayIncome,
        expense: todayExpense,
        total: todayTotal,
        trend: {
          income: {
            value: incomeTrend,
            label: "vs yesterday",
          },
          expense: {
            value: expenseTrend,
            label: "vs yesterday",
          },
        },
      },
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error("Today budget API error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
