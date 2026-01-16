import { NextRequest, NextResponse } from "next/server"
import { addDays, differenceInCalendarDays, formatISO, subDays } from "date-fns"

function parseDate(param?: string | null): Date | null {
  if (!param) return null
  const d = new Date(param)
  return Number.isNaN(d.getTime()) ? null : d
}

export async function GET(req: NextRequest) {
  // Fallback to last 30 days if no params
  const endParam = req.nextUrl.searchParams.get("end_date")
  const startParam = req.nextUrl.searchParams.get("start_date")

  const today = new Date()
  const endDate = parseDate(endParam) ?? today
  const startDate = parseDate(startParam) ?? subDays(endDate, 30)

  // Ensure start <= end
  const effectiveStart = startDate > endDate ? endDate : startDate
  const days = Math.max(1, differenceInCalendarDays(endDate, effectiveStart) + 1)

  const trend = Array.from({ length: days }).map((_, idx) => {
    const date = addDays(effectiveStart, idx)
    // Simple placeholder data; replace with real aggregation when available
    const income = 250
    const expenses = 140
    return {
      date: formatISO(date, { representation: "date" }),
      income,
      expenses,
    }
  })

  const totalIncome = trend.reduce((sum, day) => sum + day.income, 0)
  const totalExpenses = trend.reduce((sum, day) => sum + day.expenses, 0)

  return NextResponse.json({
    success: true,
    period: {
      start_date: formatISO(effectiveStart, { representation: "date" }),
      end_date: formatISO(endDate, { representation: "date" }),
      total_income: totalIncome,
      total_expenses: totalExpenses,
    },
    trend,
  })
}
