"use client"

import type React from "react"

import { useState, useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  Plus,
  CreditCard,
  Wallet,
  Landmark,
  TrendingUp,
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  ArrowUp,
  ArrowDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useBudgetStore, type AccountType } from "@/hooks/use-budget-store"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { LineChart } from "@mui/x-charts/LineChart"
import { cn } from "@/lib/utils"
import { animations } from "@/lib/animations"

type AccountGroup = {
  type: string
  title: string
  accounts: any[]
  totalBalance: number
  monthChange?: number
  isOpen: boolean
}

export function AccountsPage() {
  const router = useRouter()
  const { accounts, addAccount, updateAccount, deleteAccount } = useBudgetStore()
  const [isAddingAccount, setIsAddingAccount] = useState(false)
  const [editingAccount, setEditingAccount] = useState<string | null>(null)
  const [accountGroups, setAccountGroups] = useState<AccountGroup[]>([])
  const [activeTab, setActiveTab] = useState<"totals" | "percent">("totals")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const [chartWidth, setChartWidth] = useState(0)

  // Form state
  const [name, setName] = useState("")
  const [type, setType] = useState<AccountType>("checking")
  const [balance, setBalance] = useState("")
  const [institution, setInstitution] = useState("")
  const [color, setColor] = useState("#3b82f6")

  // Calculate total assets and group accounts
  useEffect(() => {
    const groups: Record<string, AccountGroup> = {
      cash: {
        type: "cash",
        title: "Cash",
        accounts: [],
        totalBalance: 0,
        isOpen: true,
      },
      investments: {
        type: "investments",
        title: "Investments",
        accounts: [],
        totalBalance: 0,
        isOpen: true,
      },
      credit: {
        type: "credit",
        title: "Credit Cards",
        accounts: [],
        totalBalance: 0,
        isOpen: true,
      },
      loans: {
        type: "loans",
        title: "Loans",
        accounts: [],
        totalBalance: 0,
        isOpen: true,
      },
    }

    accounts.forEach((account) => {
      let groupKey = "cash"

      if (account.type === "investment") {
        groupKey = "investments"
      } else if (account.type === "credit") {
        groupKey = "credit"
      } else if (account.type === "loan") {
        groupKey = "loans"
      } else if (account.type === "checking" || account.type === "savings") {
        groupKey = "cash"
      }

      if (groups[groupKey]) {
        groups[groupKey].accounts.push(account)
        groups[groupKey].totalBalance += account.balance
      }
    })

    // Convert to array and filter out empty groups
    const groupsArray = Object.values(groups).filter((group) => group.accounts.length > 0)
    setAccountGroups(groupsArray)
  }, [accounts])

  const chartHeight = 260

  useEffect(() => {
    const container = chartContainerRef.current
    if (!container) return

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) {
        setChartWidth(entry.contentRect.width)
      }
    })

    observer.observe(container)

    return () => {
      observer.disconnect()
    }
  }, [])

  // Reset form
  const resetForm = () => {
    setName("")
    setType("checking")
    setBalance("")
    setInstitution("")
    setColor("#3b82f6")
  }

  const handleRefreshAll = async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    try {
      if (useBudgetStore.persist?.rehydrate) {
        await useBudgetStore.persist.rehydrate()
      } else {
        await new Promise((resolve) => setTimeout(resolve, 800))
      }

      toast({
        title: "Accounts refreshed",
        description: "Latest balances are now up to date.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Refresh failed",
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  // Load account data for editing
  const loadAccountForEditing = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId)
    if (!account) return

    setName(account.name)
    setType(account.type)
    setBalance(account.balance.toString())
    setInstitution(account.institution || "")
    setColor(account.color || "#3b82f6")
    setEditingAccount(accountId)
  }

  const handleViewTransactions = (accountId: string) => {
    router.push(`/transactions?account=${accountId}`)
  }

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const balanceValue = Number.parseFloat(balance)

      if (isNaN(balanceValue)) {
        toast({
          variant: "destructive",
          title: "Invalid balance",
          description: "Please enter a valid number for the balance",
        })
        return
      }

      if (editingAccount) {
        updateAccount(editingAccount, {
          name,
          type,
          balance: balanceValue,
          institution,
          color,
        })

        setEditingAccount(null)
      } else {
        addAccount({
          name,
          type,
          balance: balanceValue,
          institution,
          color,
        })
      }

      resetForm()
      setIsAddingAccount(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save account",
      })
    }
  }

  // Handle account deletion
  const handleDeleteAccount = (accountId: string) => {
    if (confirm("Are you sure you want to delete this account? This action cannot be undone.")) {
      const success = deleteAccount(accountId)

      if (!success) {
        toast({
          variant: "destructive",
          title: "Cannot delete account",
          description: "This account has transactions associated with it",
        })
      }
    }
  }

  // Get icon for account type
  const getAccountTypeIcon = (type: AccountType) => {
    switch (type) {
      case "checking":
        return <Wallet className="h-5 w-5" />
      case "savings":
        return <Landmark className="h-5 w-5" />
      case "credit":
        return <CreditCard className="h-5 w-5" />
      case "investment":
        return <TrendingUp className="h-5 w-5" />
      default:
        return <CreditCard className="h-5 w-5" />
    }
  }

  // Format account type label
  const formatAccountType = (type: AccountType) => {
    return type.charAt(0).toUpperCase() + type.slice(1)
  }

  // Toggle group open/closed
  const toggleGroup = (groupType: string) => {
    setAccountGroups(
      accountGroups.map((group) => (group.type === groupType ? { ...group, isOpen: !group.isOpen } : group)),
    )
  }

  // Calculate total assets and liabilities
  const totalAssets = accountGroups.reduce((sum, group) => {
    if (group.type !== "credit" && group.type !== "loans") {
      return sum + group.totalBalance
    }
    return sum
  }, 0)

  const totalLiabilities = accountGroups.reduce((sum, group) => {
    if (group.type === "credit" || group.type === "loans") {
      return sum + Math.abs(group.totalBalance)
    }
    return sum
  }, 0)

  const netWorth = totalAssets - totalLiabilities

  const chartColor = "#ffffff"

  const balanceTrendData = useMemo(() => {
    if (accounts.length === 0) {
      return [{ label: "No accounts", value: 0 }]
    }

    let runningTotal = 0
    return accounts.map((account, index) => {
      runningTotal += account.balance
      return {
        label: account.name || `Account ${index + 1}`,
        value: Number(runningTotal.toFixed(2)),
      }
    })
  }, [accounts])

  const chartLabels = balanceTrendData.map((point) => point.label)
  const chartValues = balanceTrendData.map((point) => point.value)
  const hasAccountData = accounts.length > 0
  const [chartMinValue, chartMaxValue] =
    chartValues.length > 0
      ? [Math.min(...chartValues, 0), Math.max(...chartValues, 0)]
      : [0, 0]
  const normalizedChartDomain =
    chartMaxValue === chartMinValue
      ? { min: chartMinValue - 1, max: chartMaxValue + 1 }
      : { min: chartMinValue, max: chartMaxValue }

  const previousPoint = chartValues.length > 1 ? chartValues[chartValues.length - 2] : null
  const latestPoint = chartValues.length > 0 ? chartValues[chartValues.length - 1] : null
  const latestChangeValue =
    latestPoint !== null && previousPoint !== null ? latestPoint - previousPoint : 0
  const latestChangePercent =
    previousPoint !== null && previousPoint !== 0 ? (latestChangeValue / Math.abs(previousPoint)) * 100 : 0
  const changeIsPositive = latestChangeValue >= 0

  const formatCurrency = (value: number | null) => {
    if (value === null || Number.isNaN(value)) {
      return "$0"
    }
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: Math.abs(value) >= 1000 ? 0 : 2,
    })
  }

  const getPercentage = (value: number, total: number) => {
    if (total === 0) {
      return 0
    }
    return (value / total) * 100
  }

  const cashBalance = accountGroups.find((g) => g.type === "cash")?.totalBalance || 0
  const investmentsBalance = accountGroups.find((g) => g.type === "investments")?.totalBalance || 0
  const cashPercentage = getPercentage(cashBalance, totalAssets)
  const investmentsPercentage = getPercentage(investmentsBalance, totalAssets)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Accounts</h1>
          <p className="text-muted-foreground">Manage your financial accounts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefreshAll} disabled={isRefreshing}>
            {isRefreshing ? <LoadingSpinner className="mr-2 h-4 w-4" /> : <RefreshCw className="mr-2 h-4 w-4 text-primary" />}
            {isRefreshing ? "Refreshing..." : "Refresh all"}
          </Button>
          <Button
            onClick={() => {
              resetForm()
              setIsAddingAccount(true)
            }}
            size="sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add account
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.8fr,1fr] items-start">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col space-y-2">
                <div className="text-sm uppercase text-muted-foreground">Net Worth</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">
                    {netWorth.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                  </span>
                  {hasAccountData ? (
                    <>
                      <span className="flex items-center text-sm font-medium text-green-600">
                        <ArrowUp className="mr-1 h-3 w-3" />
                        {formatCurrency(0)} (0%)
                      </span>
                      <span className="text-sm text-muted-foreground">1 month change</span>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">Add accounts to begin tracking performance</span>
                  )}
                </div>
              </div>

              <div
                ref={chartContainerRef}
                className="mt-4 rounded-2xl border border-muted/40 bg-muted/10 p-3 shadow-inner"
                style={{ minHeight: chartHeight + 24 }}
              >
                {hasAccountData ? (
                  <LineChart
                    height={chartHeight}
                    width={chartWidth || undefined}
                    series={[
                      {
                        data: chartValues,
                        area: true,
                        color: "#059669",
                        curve: "monotoneX",
                      },
                    ]}
                    xAxis={[
                      {
                        scaleType: "point",
                        data: chartLabels,
                        tickLabelStyle: { fontSize: 11 },
                      },
                    ]}
                    yAxis={[
                      {
                        tickLabelStyle: { fontSize: 11 },
                      },
                    ]}
                    margin={{ top: 10, right: 12, bottom: 26, left: 28 }}
                    sx={{ "--ChartsLegend-itemWidth": "120px" }}
                  />
                ) : (
                  <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-muted text-sm text-muted-foreground">
                    Add your first account to see your cumulative net worth progress here.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {accountGroups.length === 0 ? (
            <Card className="border border-dashed border-muted text-center">
              <CardContent className="space-y-4 p-10">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Wallet className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-6 p-6">
                  <p className="text-lg font-semibold">No accounts yet</p>
                  <p className="text-sm text-muted-foreground">
                    Link your checking, savings, credit, or investment accounts to see them listed here.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    resetForm()
                    setIsAddingAccount(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add your first account
                </Button>
              </CardContent>
            </Card>
          ) : (
            accountGroups.map((group) => (
              <Card key={group.type} className="overflow-hidden">
                <div className="flex cursor-pointer items-center justify-between p-4 hover:bg-muted/50" onClick={() => toggleGroup(group.type)}>
                  <div className="flex items-center gap-2">
                    {group.isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    <span className="font-medium">{group.title}</span>
                  </div>
                  <div className="font-medium">
                    {group.totalBalance.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                  </div>
                </div>

                {group.isOpen && (
                  <div className="divide-y">
                    {group.accounts.map((account) => (
                      <div key={account.id} className="flex items-center justify-between p-4 pl-10 hover:bg-muted/30">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                            style={{ backgroundColor: account.color || "#3b82f6" }}
                          >
                            {account.institution ? account.institution.charAt(0).toUpperCase() : "A"}
                          </div>
                          <div>
                            <div className="font-medium">{account.name}</div>
                            <div className="text-xs text-muted-foreground">{formatAccountType(account.type)}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className={`font-medium ${account.balance >= 0 ? "" : "text-red-600"}`}>
                              {account.balance.toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                              })}
                            </div>
                            <div className="text-xs text-muted-foreground">Updated moments ago</div>
                          </div>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                {isRefreshing ? (
                                  <LoadingSpinner className="mr-2 h-4 w-4" />
                                ) : (
                                  <RefreshCw className="mr-2 h-4 w-4 text-primary" />
                                )}
                                <span className="sr-only">Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => loadAccountForEditing(account.id)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleViewTransactions(account.id)}>
                                <ExternalLink className="mr-2 h-4 w-4" />
                                View Transactions
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteAccount(account.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>

        <div className="w-full min-w-[280px]">
          <Card className="sticky top-6">
            <CardContent className="p-6">
              <h3 className="mb-4 text-lg font-medium">Summary</h3>

              <Tabs defaultValue="totals" className="w-full" onValueChange={(value) => setActiveTab(value as "totals" | "percent")}>
                <TabsList className="mb-4 grid w-full grid-cols-2 pb-1">
                  <TabsTrigger value="totals">Totals</TabsTrigger>
                  <TabsTrigger value="percent">Percent</TabsTrigger>
                </TabsList>

                <TabsContent value="totals" className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="font-medium">Assets</h4>
                      <span className="font-medium">
                        {totalAssets.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </span>
                    </div>

                    <Progress value={100} className="mb-4 h-2" />

                    <div className="space-y-2">
                      {accountGroups
                        .filter((g) => g.type !== "credit" && g.type !== "loans")
                        .map((group) => (
                          <div key={group.type} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`h-3 w-3 rounded-full ${group.type === "cash" ? "bg-emerald-500" : "bg-blue-400"}`}></div>
                              <span>{group.title}</span>
                            </div>
                            <span>
                              {group.totalBalance.toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                              })}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="font-medium">Liabilities</h4>
                      <span className="font-medium">
                        {totalLiabilities.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </span>
                    </div>

                    {totalLiabilities > 0 ? (
                      <>
                        <Progress value={100} className="mb-4 h-2" />

                        <div className="space-y-2">
                          {accountGroups
                            .filter((g) => g.type === "credit" || g.type === "loans")
                            .map((group) => (
                              <div key={group.type} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                                  <span>{group.title}</span>
                                </div>
                                <span>
                                  {Math.abs(group.totalBalance).toLocaleString("en-US", {
                                    style: "currency",
                                    currency: "USD",
                                  })}
                                </span>
                              </div>
                            ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-sm text-muted-foreground">No liabilities</div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="percent" className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="font-medium">Assets</h4>
                      <span className="font-medium">100%</span>
                    </div>

                    <div className="mb-4 flex h-2 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full bg-emerald-500" style={{ width: `${cashPercentage}%` }}></div>
                      <div className="h-full bg-blue-400" style={{ width: `${investmentsPercentage}%` }}></div>
                    </div>

                    <div className="space-y-2">
                      {accountGroups
                        .filter((g) => g.type !== "credit" && g.type !== "loans")
                        .map((group) => (
                          <div key={group.type} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`h-3 w-3 rounded-full ${group.type === "cash" ? "bg-emerald-500" : "bg-blue-400"}`}></div>
                              <span>{group.title}</span>
                            </div>
                            <span>{getPercentage(group.totalBalance, totalAssets).toFixed(1)}%</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {totalLiabilities > 0 && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <h4 className="font-medium">Liabilities</h4>
                        <span className="font-medium">100%</span>
                      </div>

                      <Progress value={100} className="mb-4 h-2" />

                      <div className="space-y-2">
                        {accountGroups
                          .filter((g) => g.type === "credit" || g.type === "loans")
                          .map((group) => (
                            <div key={group.type} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-red-500"></div>
                                <span>{group.title}</span>
                              </div>
                              <span>{getPercentage(Math.abs(group.totalBalance), totalLiabilities).toFixed(1)}%</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <div className="mt-6 border-t pt-4">
                <Button variant="outline" className="w-full text-sm">
                  Download CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}