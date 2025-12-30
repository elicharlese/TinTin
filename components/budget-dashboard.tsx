"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BudgetSummary } from "@/components/budget-summary"
import { TransactionSpreadsheet } from "@/components/transaction-spreadsheet"
import { CategoryBreakdown } from "@/components/category-breakdown"
import { useBudgetStore } from "@/hooks/use-budget-store"

export function BudgetDashboard() {
  const [activeTab, setActiveTab] = useState("spreadsheet")
  const { transactions, categories } = useBudgetStore()

  return (
    <div className="space-y-6">
      <Tabs defaultValue="spreadsheet" onValueChange={setActiveTab} className="w-full">
        <TabsList className="inline-flex items-center gap-1 rounded-full bg-white/70 px-1 py-1 shadow-sm ring-1 ring-border/60 dark:bg-slate-900/40 dark:ring-slate-800/80">
          <TabsTrigger
            value="spreadsheet"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-300"
          >
            Transactions
          </TabsTrigger>
          <TabsTrigger
            value="summary"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-300"
          >
            Summary
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-300"
          >
            Categories
          </TabsTrigger>
        </TabsList>
        <TabsContent value="spreadsheet" className="pt-4">
          <TransactionSpreadsheet />
        </TabsContent>
        <TabsContent value="summary" className="pt-4">
          <BudgetSummary />
        </TabsContent>
        <TabsContent value="categories" className="pt-4">
          <CategoryBreakdown />
        </TabsContent>
      </Tabs>
    </div>
  )
}

