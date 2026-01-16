"use client"

import { BudgetBarChart } from "@/components/budget-bar-chart"
import { BudgetBattery } from "@/components/budget-battery"
import { BudgetMonthly } from "@/components/budget-monthly"
import { BudgetProgress } from "@/components/budget-progress"
import { BudgetSummary } from "@/components/budget-summary"
import { BudgetTodayBoard } from "@/components/budget-today-board"
import { BudgetTodayEnhanced } from "@/components/budget-today-enhanced"
import { BudgetMonthlySpreadsheet } from "@/components/budget-monthly-spreadsheet"
import { BudgetYearlySpreadsheet } from "@/components/budget-yearly-spreadsheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function BudgetPage() {
  return (
    <div className="flex-1 space-y-8 p-4 pt-6 pb-28 md:p-8 md:pb-36">
      <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-background p-6 shadow-lg shadow-primary/5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Spending intelligence</p>
            <h1 className="text-3xl font-bold tracking-tight">Budget Control Center</h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Monitor your daily runway, compare actual spending to your targets, and adjust budgets with one click.
            </p>
          </div>
          <BudgetBattery className="w-full lg:w-auto" />
        </div>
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

        <TabsContent value="today">
          <BudgetTodayEnhanced />
        </TabsContent>

        <TabsContent value="monthly">
          <BudgetMonthlySpreadsheet />
        </TabsContent>

        <TabsContent value="yearly">
          <BudgetYearlySpreadsheet />
        </TabsContent>
      </Tabs>
    </div>
  )
}