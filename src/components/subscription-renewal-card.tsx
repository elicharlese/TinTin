"use client"

import { useState, useEffect, useMemo } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/Icon"
import ScheduleIcon from "@mui/icons-material/Schedule"

interface SubscriptionRenewalCardProps {
  className?: string
  isCollapsed?: boolean
}

export function SubscriptionRenewalCard({ className, isCollapsed = false }: SubscriptionRenewalCardProps) {
  const [daysRemaining, setDaysRemaining] = useState<number>(0)
  const [isVisible, setIsVisible] = useState(false)

  // Mock renewal date - in a real app, this would come from user subscription data
  const renewalDate = useMemo(() => new Date("2026-02-15T00:00:00.000Z"), []) // Example: Feb 15, 2026

  useEffect(() => {
    const dismissed = localStorage.getItem("subscriptionRenewalDismissed") === "true"
    setIsVisible(!dismissed)
  }, [])

  useEffect(() => {
    const calculateDaysRemaining = () => {
      const now = new Date()
      const timeDiff = renewalDate.getTime() - now.getTime()
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24))
      setDaysRemaining(Math.max(0, daysDiff))
    }

    calculateDaysRemaining()

    // Update every hour
    const interval = setInterval(calculateDaysRemaining, 1000 * 60 * 60)

    return () => clearInterval(interval)
  }, [renewalDate])

  const getUrgencyColor = () => {
    if (daysRemaining <= 3) return "text-red-500"
    if (daysRemaining <= 7) return "text-orange-500"
    if (daysRemaining <= 14) return "text-yellow-500"
    return "text-green-500"
  }

  const getUrgencyBg = () => {
    if (daysRemaining <= 3) return "bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/30"
    if (daysRemaining <= 7) return "bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/20 dark:hover:bg-orange-950/30"
    if (daysRemaining <= 14) return "bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-950/20 dark:hover:bg-yellow-950/30"
    return "bg-green-50 hover:bg-green-100 dark:bg-green-950/20 dark:hover:bg-green-950/30"
  }

  const handleDismiss = () => {
    localStorage.setItem("subscriptionRenewalDismissed", "true")
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <div
      className={cn(
        "absolute bottom-0 left-0 right-0 flex items-center gap-3 rounded-t-lg border-t border-border bg-card/95 backdrop-blur-sm px-3 py-4 shadow-lg transition-all duration-200",
        getUrgencyBg(),
        isCollapsed ? "justify-center" : "",
        className
      )}
    >
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Dismiss subscription renewal reminder"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="flex items-center gap-2">
        <ScheduleIcon
          sx={{ fontSize: 16 }}
          className={cn("transition-colors", getUrgencyColor())}
        />
        {!isCollapsed && (
          <div className="flex flex-col">
            <span className="text-xs font-medium text-muted-foreground">
              Subscription Renewal
            </span>
            <span className={cn("text-sm font-semibold", getUrgencyColor())}>
              {daysRemaining} {daysRemaining === 1 ? "day" : "days"} left
            </span>
          </div>
        )}
      </div>
    </div>
  )
}