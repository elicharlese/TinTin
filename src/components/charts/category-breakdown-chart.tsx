"use client"

import { useMemo } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useChartColors } from "@/hooks/use-chart-colors"

interface CategoryBreakdownChartProps {
  rootCategoryId?: string
  showCard?: boolean
  mode?: "expense" | "income" | "all"
}

export function CategoryBreakdownChart({ rootCategoryId, showCard = true, mode = "expense" }: CategoryBreakdownChartProps) {
   const { transactions, categories } = useBudgetStore()
   const { categorical } = useChartColors()

  // Get all subcategories of a category
  const getSubcategories = (parentId: string): string[] => {
    const directSubcats = categories.filter((c) => c.parentId === parentId).map((c) => c.id)
    const nestedSubcats = directSubcats.flatMap((subcatId) => getSubcategories(subcatId))
    return [...directSubcats, ...nestedSubcats]
  }

  const isExpenseMode = mode === "expense"

  // Calculate category totals
  const categoryData = useMemo(() => {
    // Filter transactions if rootCategoryId is provided
    let filteredTransactions = transactions.filter((transaction) => {
      if (mode === "income") return transaction.amount > 0
      if (mode === "expense") return transaction.amount < 0
      return true
    })
    let relevantCategories = categories

    if (rootCategoryId) {
      const allCategoryIds = [rootCategoryId, ...getSubcategories(rootCategoryId)]
      filteredTransactions = transactions.filter((t) => allCategoryIds.includes(t.categoryId))
      relevantCategories = categories.filter((c) => allCategoryIds.includes(c.id))
    }

    // Group transactions by category
    const categoryTotals: Record<string, number> = {}

    filteredTransactions.forEach((transaction) => {
      if (!categoryTotals[transaction.categoryId]) {
        categoryTotals[transaction.categoryId] = 0
      }
      const contribution = isExpenseMode ? Math.abs(transaction.amount) : transaction.amount
      categoryTotals[transaction.categoryId] += contribution
    })

    // Convert to chart data format
     return Object.entries(categoryTotals)
       .map(([categoryId, amount], index) => {
         const category = relevantCategories.find((c) => c.id === categoryId)
         return {
           name: category?.name || "Unknown",
           value: amount,
           color: categorical[index % categorical.length],
         }
       })
      .sort((a, b) => b.value - a.value)
      .slice(0, 10) // Show top 10 categories
  }, [transactions, categories, rootCategoryId, mode, getSubcategories, isExpenseMode, categorical])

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

  const chartContent = categoryData.length === 0 ? (
    <div className="h-80 flex items-center justify-center">
      <p className="text-muted-foreground">No transaction data available</p>
    </div>
  ) : (
    <div className="h-80 p-2">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
          <Pie
            data={categoryData}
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
            {categoryData.map((entry, index) => (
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

  if (showCard) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {chartContent}
        </CardContent>
      </Card>
    )
  }

  return chartContent
}

