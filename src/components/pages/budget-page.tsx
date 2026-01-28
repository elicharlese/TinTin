"use client"

import { useState } from "react"

import { BudgetBarChart } from "@/components/charts/budget-bar-chart"
import { BudgetBattery } from "@/components/features/budget/budget-battery"
import { BudgetTodayBoard } from "@/components/features/budget/budget-today-board"
import { BudgetMonthly } from "@/components/features/budget/budget-monthly"
import { BudgetYearlySpreadsheet } from "@/components/features/budget/budget-yearly-spreadsheet"
import { BudgetSummary } from "@/components/features/budget/budget-summary"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ChevronUp, ChevronDown } from "lucide-react"

export function BudgetPage() {
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(false)

  return (
    <div className="flex-1 space-y-8 p-4 pt-6 pb-28 md:p-8 md:pb-36">
      <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-background p-6 shadow-lg shadow-primary/5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Spending intelligence</p>
            <h1 className="text-3xl font-bold tracking-tight">Budget Control Center</h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Monitor your daily runway, compare actual spending to your targets, and adjust budgets with one click.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 rounded-full text-xs"
            onClick={() => setIsSummaryCollapsed((prev) => !prev)}
            aria-expanded={!isSummaryCollapsed}
            aria-label={isSummaryCollapsed ? "Expand budget summary" : "Collapse budget summary"}
          >
            {isSummaryCollapsed ? (
              <>
                <ChevronDown className="h-4 w-4" /> Expand
              </>
            ) : (
              <>
                <ChevronUp className="h-4 w-4" /> Collapse
              </>
            )}
          </Button>
        </div>

        {!isSummaryCollapsed && (
          <div className="mt-4 grid gap-6 lg:grid-cols-[2fr_minmax(280px,1fr)]">
            <div className="space-y-3">
              <BudgetSummary />
            </div>
            <BudgetBattery className="w-full" />
          </div>
        )}
      </section>

      <Tabs defaultValue="today" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Choose a time horizon</p>
            <h2 className="text-2xl font-semibold">Budget views</h2>
          </div>
          <TabsList className="inline-flex items-center gap-1 rounded-2xl border border-border/60 bg-muted/20 p-1">
            <TabsTrigger
              value="today"
              className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              Today
            </TabsTrigger>
            <TabsTrigger
              value="monthly"
              className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              Monthly
            </TabsTrigger>
            <TabsTrigger
              value="yearly"
              className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              Yearly
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="today" className="space-y-6">
          <BudgetTodayBoard />
          <BudgetBarChart />
        </TabsContent>

        <TabsContent value="monthly" className="space-y-6">
          <BudgetMonthly />
        </TabsContent>

        <TabsContent value="yearly" className="space-y-6">
          <BudgetYearlySpreadsheet />
        </TabsContent>
      </Tabs>
    </div>
  )
}