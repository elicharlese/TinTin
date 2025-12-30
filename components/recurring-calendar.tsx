"use client"

import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, startOfWeek, endOfWeek, isSameMonth } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import type { RecurringTransaction } from "@/hooks/use-recurring-store"
import { cn } from "@/lib/utils"

type RecurringCalendarProps = {
  transactions: RecurringTransaction[]
  currentMonth: Date
  onSelectTransaction?: (transaction: RecurringTransaction) => void
  onMoveTransaction?: (transaction: RecurringTransaction, newDate: Date) => void
}

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function RecurringCalendar({
  transactions,
  currentMonth,
  onSelectTransaction,
  onMoveTransaction,
}: RecurringCalendarProps) {
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)

  const getTransactionsForDay = (day: Date) => transactions.filter((t) => t.isActive && isSameDay(t.nextDate, day))

  const getEventStyles = (transaction: RecurringTransaction) => {
    switch (transaction.type) {
      case "income":
        return "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
      case "credit":
        return "bg-sky-500/15 text-sky-300 border border-sky-400/30"
      default:
        return "bg-rose-500/15 text-rose-300 border border-rose-400/30"
    }
  }

  return (
    <div className="rounded-3xl border border-border/50 bg-background/60 backdrop-blur p-4 shadow-inner shadow-black/10">
      <div className="grid grid-cols-7 gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {weekdayLabels.map((label) => (
          <span key={label} className="text-center">
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const dayTransactions = getTransactionsForDay(day)
          const hasTransactions = dayTransactions.length > 0
          const today = isSameDay(day, new Date())
          const inCurrentMonth = isSameMonth(day, currentMonth)

          return (
            <Card
              key={day.toISOString()}
              className={cn(
                "min-h-[120px] border border-border/40 bg-card/60 transition-all duration-150 hover:border-primary/40",
                today && "ring-2 ring-primary/50",
                !inCurrentMonth && "opacity-50",
              )}
            >
              <CardContent className="p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>{format(day, "d")}</span>
                  {today && <span className="text-[10px] uppercase text-primary">Today</span>}
                </div>
                <div className="space-y-1 overflow-y-auto max-h-[78px] pr-0.5">
                  {hasTransactions ? (
                    dayTransactions.map((transaction) => (
                      <button
                        key={transaction.id}
                        type="button"
                        className={cn(
                          "w-full rounded-xl px-2 py-1.5 text-left text-[11px] leading-tight shadow-sm hover:shadow-lg transition-shadow",
                          getEventStyles(transaction),
                        )}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData("application/json", JSON.stringify(transaction))
                          onSelectTransaction?.(transaction)
                        }}
                        onDragOver={(event) => event.preventDefault()}
                        onDragEnd={(event) => {
                          const data = event.dataTransfer.getData("application/json")
                          if (!data) return
                          const draggedTransaction: RecurringTransaction = JSON.parse(data)
                          onMoveTransaction?.(draggedTransaction, day)
                        }}
                        onDrop={(event) => {
                          event.preventDefault()
                          const data = event.dataTransfer.getData("application/json")
                          if (!data) return
                          const draggedTransaction: RecurringTransaction = JSON.parse(data)
                          onMoveTransaction?.(draggedTransaction, day)
                        }}
                        onClick={() => onSelectTransaction?.(transaction)}
                      >
                        <div className="font-semibold truncate">{transaction.name}</div>
                        <div className="text-[10px] opacity-80">{formatCurrency(transaction.amount)}</div>
                      </button>
                    ))
                  ) : (
                    <div className="text-[11px] text-muted-foreground/70 italic">No activity</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

