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
        <TabsList className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[hsl(150,20%,12%)]/80 px-1.5 py-[2px] shadow-[0_1px_12px_rgba(0,0,0,0.35)] ring-1 ring-emerald-300/10 backdrop-blur-sm">
          <TabsTrigger
            value="spreadsheet"
            className="rounded-xl px-5 py-2 text-sm font-semibold tracking-wide text-emerald-50/80 transition-all duration-200 data-[state=active]:bg-[#8fca7b] data-[state=active]:text-emerald-950 data-[state=active]:shadow-[inset_0_-2px_4px_rgba(0,0,0,0.15)] data-[state=active]:ring-1 data-[state=active]:ring-white/30 hover:text-white"
          >
            Transactions
          </TabsTrigger>
          <TabsTrigger
            value="summary"
            className="rounded-xl px-5 py-2 text-sm font-semibold tracking-wide text-emerald-50/80 transition-all duration-200 data-[state=active]:bg-[#8fca7b] data-[state=active]:text-emerald-950 data-[state=active]:shadow-[inset_0_-2px_4px_rgba(0,0,0,0.15)] data-[state=active]:ring-1 data-[state=active]:ring-white/30 hover:text-white"
          >
            Summary
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="rounded-xl px-5 py-2 text-sm font-semibold tracking-wide text-emerald-50/80 transition-all duration-200 data-[state=active]:bg-[#8fca7b] data-[state=active]:text-emerald-950 data-[state=active]:shadow-[inset_0_-2px_4px_rgba(0,0,0,0.15)] data-[state=active]:ring-1 data-[state=active]:ring-white/30 hover:text-white"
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

