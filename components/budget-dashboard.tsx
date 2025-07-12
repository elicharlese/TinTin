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
        <TabsList className="gradient-card border-0">
          <TabsTrigger value="spreadsheet" className="data-[state=active]:gradient-primary data-[state=active]:text-white">Transactions</TabsTrigger>
          <TabsTrigger value="summary" className="data-[state=active]:gradient-primary data-[state=active]:text-white">Summary</TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:gradient-primary data-[state=active]:text-white">Categories</TabsTrigger>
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

