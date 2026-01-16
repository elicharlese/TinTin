"use client"

import { useMemo } from "react"
import { useTheme } from "next-themes"

// Chart color palette that adapts to light/dark themes
export function useChartColors() {
  const { theme } = useTheme()
  const isDark = theme === "dark"

  // Primary colors for data series (main chart elements)
  const primary = {
    // Income, positive values, success states
    income: isDark ? "hsl(142 76% 60%)" : "hsl(142 76% 50%)", // success color
    // Expenses, negative values, error states
    expense: isDark ? "hsl(0 84% 60%)" : "hsl(0 84% 50%)", // destructive color
    // Budget, planned amounts
    budget: isDark ? "hsl(109 24% 54%)" : "hsl(109 24% 54%)", // primary color
    // Over budget, warnings
    overBudget: isDark ? "hsl(48 96% 60%)" : "hsl(48 96% 50%)", // warning color
    // Net flow, trends
    trend: isDark ? "hsl(110 25% 65%)" : "hsl(110 20% 60%)", // accent color
  }

  // Secondary colors for backgrounds and grids (already using CSS vars)
  const secondary = {
    grid: "hsl(var(--border))",
    background: "hsl(var(--background))",
    muted: "hsl(var(--muted))",
  }

  // Accent colors for highlights and legends
  const accent = {
    highlight: isDark ? "hsl(258 90% 60%)" : "hsl(258 90% 50%)", // ai color
    legend: isDark ? "hsl(217 91% 60%)" : "hsl(217 91% 50%)", // human color
  }

  return useMemo(() => {
    // Primary colors for data series (main chart elements)
    const primary = {
      // Income, positive values, success states
      income: isDark ? "hsl(142 76% 60%)" : "hsl(142 76% 50%)", // success color
      // Expenses, negative values, error states
      expense: isDark ? "hsl(0 84% 60%)" : "hsl(0 84% 50%)", // destructive color
      // Budget, planned amounts
      budget: isDark ? "hsl(109 24% 54%)" : "hsl(109 24% 54%)", // primary color
      // Over budget, warnings
      overBudget: isDark ? "hsl(48 96% 60%)" : "hsl(48 96% 50%)", // warning color
      // Net flow, trends
      trend: isDark ? "hsl(110 25% 65%)" : "hsl(110 20% 60%)", // accent color
    }

    // Secondary colors for backgrounds and grids (already using CSS vars)
    const secondary = {
      grid: "hsl(var(--border))",
      background: "hsl(var(--background))",
      muted: "hsl(var(--muted))",
    }

    // Accent colors for highlights and legends
    const accent = {
      highlight: isDark ? "hsl(258 90% 60%)" : "hsl(258 90% 50%)", // ai color
      legend: isDark ? "hsl(217 91% 60%)" : "hsl(217 91% 50%)", // human color
    }

    // Categorical colors for pie charts and multi-series
    const categorical = [
      // Primary variations
      isDark ? "hsl(109 24% 54%)" : "hsl(109 24% 54%)", // primary
      isDark ? "hsl(110 20% 50%)" : "hsl(110 15% 65%)", // secondary
      isDark ? "hsl(110 25% 65%)" : "hsl(110 20% 60%)", // accent

      // Semantic colors
      isDark ? "hsl(142 76% 60%)" : "hsl(142 76% 50%)", // success
      isDark ? "hsl(0 84% 60%)" : "hsl(0 84% 50%)", // destructive
      isDark ? "hsl(48 96% 60%)" : "hsl(48 96% 50%)", // warning
      isDark ? "hsl(258 90% 60%)" : "hsl(258 90% 50%)", // ai
      isDark ? "hsl(217 91% 60%)" : "hsl(217 91% 50%)", // human

      // Extended palette for more categories
      isDark ? "hsl(150 20% 50%)" : "hsl(150 15% 70%)",
      isDark ? "hsl(200 30% 55%)" : "hsl(200 25% 65%)",
      isDark ? "hsl(280 25% 60%)" : "hsl(280 20% 70%)",
      isDark ? "hsl(320 30% 55%)" : "hsl(320 25% 65%)",
    ]

    return {
      primary,
      secondary,
      accent,
      categorical,
      isDark,
    }
  }, [isDark])
}