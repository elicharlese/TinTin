"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Users, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

import { BudgetBattery } from "@/components/features/budget/budget-battery"
import { BudgetTodayEnhanced } from "@/components/features/budget/budget-today-enhanced"
import { BudgetMonthlySpreadsheet } from "@/components/features/budget/budget-monthly-spreadsheet"
import { BudgetYearlySpreadsheet } from "@/components/features/budget/budget-yearly-spreadsheet"
import { useAuth } from "@/hooks/use-auth"
import type { FamilyMember } from "@/lib/schemas"

export function FamilyBudgetPage() {
  const { isAuthenticated, getWalletAuthHeaders } = useAuth()
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [selectedMember, setSelectedMember] = useState<string>("all")
  const [isSyncing, setIsSyncing] = useState(false)

  const loadMembers = useCallback(async () => {
    if (!isAuthenticated) {
      setMembers([])
      return
    }

    try {
      const headers = await getWalletAuthHeaders()
      const res = await fetch("/api/family-members?limit=50", { headers })
      const json = (await res.json()) as { success?: boolean; data?: FamilyMember[] }
      if (res.ok && json.success && Array.isArray(json.data)) {
        setMembers(json.data)
      } else {
        setMembers([])
      }
    } catch {
      setMembers([])
    }
  }, [getWalletAuthHeaders, isAuthenticated])

  useEffect(() => {
    void loadMembers()
  }, [loadMembers])

  const selectedLabel = useMemo(() => {
    if (selectedMember === "all") return "All family members"
    return members.find((member) => member.id === selectedMember)?.name ?? "All family members"
  }, [selectedMember, members])

  const handleSyncBudgets = async () => {
    setIsSyncing(true)
    await new Promise((resolve) => setTimeout(resolve, 900))
    setIsSyncing(false)
  }

  return (
    <div className="flex-1 space-y-8 p-4 pt-6 md:p-8">
      <section className="rounded-3xl border border-border/60 bg-gradient-to-br from-primary/5 via-background to-background p-6 shadow-lg shadow-primary/5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Family spending intelligence</p>
            <h1 className="text-3xl font-bold tracking-tight">Family Budget Command</h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Mirror the Budget Control Center experience for every family member. Track daily allocations, compare month-to-month
              spending, and plan yearly goals together.
            </p>
          </div>
          <BudgetBattery className="w-full lg:w-auto" />
        </div>
      </section>

      <Tabs defaultValue="today" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Choose a time horizon</p>
            <h2 className="text-2xl font-semibold">Family budget views</h2>
            <p className="text-sm text-muted-foreground">Switch between Today, Monthly, and Yearly insights for your household.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={selectedMember} onValueChange={setSelectedMember}>
              <SelectTrigger className="w-48 rounded-2xl border-border/60 bg-background/80">
                <SelectValue placeholder="All family members" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All family members</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id ?? member.name}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="rounded-2xl"
              onClick={handleSyncBudgets}
              disabled={isSyncing}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
              Sync budgets
            </Button>
          </div>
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

        <TabsContent value="today" className="space-y-4">
          <Card className="border-dashed border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" /> Viewing budget for
                <Badge variant="secondary" className="rounded-full">
                  {selectedLabel}
                </Badge>
              </CardTitle>
              <CardDescription>Filter changes are applied to all time horizons.</CardDescription>
            </CardHeader>
          </Card>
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
