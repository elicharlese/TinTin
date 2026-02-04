"use client"

import { useMemo } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBudgetStore } from "@/hooks/use-budget-store"

export function IncomeBreakdownChart() {
  const { transactions, categories } = useBudgetStore()

  // Calculate income category totals
  const incomeData = useMemo(() => {
    // Chart color palette - focused on greens and blues
    const CHART_COLORS = [
      "#16a34a", // Green-600
      "#22c55e", // Green-500
      "#4ade80", // Green-400
      "#86efac", // Green-300
      "#bbf7d0", // Green-200
      "#1e40af", // Blue-800
      "#2563eb", // Blue-600
      "#3b82f6", // Blue-500
      "#60a5fa", // Blue-400
      "#93c5fd", // Blue-300
    ]

    // Filter for income transactions (positive amounts)
    const incomeTransactions = transactions.filter((t) => t.amount > 0)

    // Group transactions by category
    const categoryTotals: Record<string, number> = {}

    incomeTransactions.forEach((transaction) => {
      if (!categoryTotals[transaction.categoryId]) {
        categoryTotals[transaction.categoryId] = 0
      }
      categoryTotals[transaction.categoryId] += transaction.amount
    })

    // Convert to chart data format
    return Object.entries(categoryTotals)
      .map(([categoryId, amount], index) => {
        const category = categories.find((c) => c.id === categoryId)
        return {
          name: category?.name || "Unknown",
          value: amount,
          color: CHART_COLORS[index % CHART_COLORS.length],
        }
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 10) // Show top 10 income sources
  }, [transactions, categories])

  if (incomeData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <p className="text-muted-foreground">No income data available</p>
      </div>
    )
  }

  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-background p-3 border border-border/30 rounded-md shadow-md">
          <p className="font-medium text-sm">{data.name}</p>
          <p className="text-xs text-muted-foreground mt-1">
            ${data.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-[300px] p-2">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
          <Pie
            data={incomeData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
            label={({ name, percent }) => {
              const pct = percent ?? 0
              return pct > 0.05 ? `${name}: ${(pct * 100).toFixed(0)}%` : ""
            }}
            strokeWidth={0.5}
            stroke="var(--background)"
          >
            {incomeData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ fontSize: "12px", paddingLeft: "20px" }}
            formatter={(value) => <span className="text-xs">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}