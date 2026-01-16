"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, DollarSign, Target, AlertCircle } from "lucide-react"

interface BudgetMetricCardProps {
  title: string
  value: number | null
  description?: string
  variant?: "income" | "expense" | "total" | "margin" | "default"
  status?: "positive" | "negative" | "neutral" | "warning"
  isLoading?: boolean
  trend?: {
    value: number
    label: string
  }
  className?: string
}

export function BudgetMetricCard({
  title,
  value,
  description,
  variant = "default",
  status,
  isLoading = false,
  trend,
  className,
}: BudgetMetricCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "income":
        return {
          cardBg: "bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10",
          titleColor: "text-green-800 dark:text-green-300",
          valueColor: "text-green-900 dark:text-green-200",
          icon: DollarSign,
          iconBg: "bg-green-100 dark:bg-green-900/30",
          iconColor: "text-green-700 dark:text-green-400"
        }
      case "expense":
        return {
          cardBg: "bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-950/20 dark:to-red-900/10",
          titleColor: "text-red-800 dark:text-red-300", 
          valueColor: "text-red-900 dark:text-red-200",
          icon: TrendingDown,
          iconBg: "bg-red-100 dark:bg-red-900/30",
          iconColor: "text-red-700 dark:text-red-400"
        }
      case "total":
        return {
          cardBg: "bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10",
          titleColor: "text-blue-800 dark:text-blue-300",
          valueColor: "text-blue-900 dark:text-blue-200", 
          icon: Target,
          iconBg: "bg-blue-100 dark:bg-blue-900/30",
          iconColor: "text-blue-700 dark:text-blue-400"
        }
      case "margin":
        return {
          cardBg: "bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10",
          titleColor: "text-purple-800 dark:text-purple-300",
          valueColor: "text-purple-900 dark:text-purple-200",
          icon: TrendingUp,
          iconBg: "bg-purple-100 dark:bg-purple-900/30", 
          iconColor: "text-purple-700 dark:text-purple-400"
        }
      default:
        return {
          cardBg: "bg-gradient-to-br from-muted/50 to-muted/30",
          titleColor: "text-foreground",
          valueColor: "text-foreground",
          icon: DollarSign,
          iconBg: "bg-muted",
          iconColor: "text-muted-foreground"
        }
    }
  }

  const getStatusColor = () => {
    if (status === "positive") return "text-green-600 dark:text-green-400"
    if (status === "negative") return "text-red-600 dark:text-red-400" 
    if (status === "warning") return "text-yellow-600 dark:text-yellow-400"
    return "text-muted-foreground"
  }

  const styles = getVariantStyles()
  const IconComponent = styles.icon

  const formatValue = (val: number | null) => {
    if (val === null) return "—"
    const formatted = Math.abs(val).toLocaleString(undefined, { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })
    const sign = val < 0 ? "-" : ""
    return `${sign}$${formatted}`
  }

  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-200 hover:shadow-md",
      styles.cardBg,
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={cn("text-sm font-semibold uppercase tracking-wide", styles.titleColor)}>
          {title}
        </CardTitle>
        <div className={cn("rounded-full p-2", styles.iconBg)}>
          <IconComponent className={cn("h-4 w-4", styles.iconColor)} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded w-24" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className={cn("text-2xl font-bold", styles.valueColor)}>
              {formatValue(value)}
            </div>
            {description && (
              <p className="text-xs text-muted-foreground">
                {description}
              </p>
            )}
            {trend && (
              <div className="flex items-center gap-1 text-xs">
                {trend.value > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : trend.value < 0 ? (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                ) : null}
                <span className={getStatusColor()}>
                  {trend.value !== 0 && (trend.value > 0 ? "+" : "")}
                  {trend.value !== 0 && `${trend.value.toFixed(1)}%`} {trend.label}
                </span>
              </div>
            )}
            {status === "warning" && (
              <div className="flex items-center gap-1 text-xs text-yellow-600 dark:text-yellow-400">
                <AlertCircle className="h-3 w-3" />
                <span>Over budget</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
