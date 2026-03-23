"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Bell,
  CalendarClock,
  CreditCard,
  Crown,
  FilePlus2,
  Plus,
  MessageCircle,
  PiggyBank,
  Target,
  Wallet,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useCryptoStore } from "@/hooks/use-crypto-store"
import { useGoalsStore } from "@/hooks/use-goals-store"
import { useAlertsStore } from "@/hooks/use-alerts-store"
import type { AutopayRule } from "@/lib/schemas"
import { FinancialAssistantPanel } from "@/components/FinancialAssistantWidget"
import { getActiveSheet, useSheetsStore, type SheetViewMode } from "@/hooks/use-sheets-store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Dialog as BaseDialog,
  DialogContent as BaseDialogContent,
  DialogHeader as BaseDialogHeader,
  DialogTitle as BaseDialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { BudgetMonthly } from "@/components/features/budget/budget-monthly"
import { BudgetYearlySpreadsheet } from "@/components/features/budget/budget-yearly-spreadsheet"

type LinkButtonProps = {
  href: string
  children: React.ReactNode
  variant?: React.ComponentProps<typeof Button>["variant"]
  className?: string
}

function LinkButton({ href, children, variant = "default", className }: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant }), 
        "text-center min-h-[44px] min-w-[44px] flex items-center justify-center touch-manipulation", 
        className
      )}
    >
      {children}
    </Link>
  )
}

type PanelKey =
  | "assistant"
  | "wallets"
  | "accounts"
  | "budgets"
  | "goals"
  | "upcoming"
  | "alerts"
  | "renewal"
  | "sheets"

type NavItem = {
  key: PanelKey
  label: string
  Icon: LucideIcon
}

const RIGHT_ITEMS: NavItem[] = [
  { key: "assistant", label: "Assistant", Icon: MessageCircle },
  { key: "wallets", label: "Wallets", Icon: Wallet },
  { key: "accounts", label: "Accounts", Icon: CreditCard },
  { key: "budgets", label: "Budgets", Icon: PiggyBank },
  { key: "goals", label: "Goals", Icon: Target },
  { key: "upcoming", label: "Upcoming", Icon: CalendarClock },
  { key: "alerts", label: "Alerts", Icon: Bell },
  { key: "sheets", label: "Sheets", Icon: FilePlus2 },
]

export function BottomQuickNav() {
  const { getWalletAuthHeaders, isAuthenticated } = useAuth()
  const router = useRouter()

  const { accounts, categories, budgets, transactions, settings } = useBudgetStore()
  const { wallets: cryptoWallets, assets: cryptoAssets } = useCryptoStore()
  const { goals } = useGoalsStore()
  const { alerts, unreadCount } = useAlertsStore()
  const sheetsStore = useSheetsStore()
  const activeSheet = getActiveSheet(sheetsStore)
  const [sheetPreviewOpen, setSheetPreviewOpen] = useState(false)

  const [activePanel, setActivePanel] = useState<PanelKey | null>(null)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const [autopayRules, setAutopayRules] = useState<AutopayRule[]>([])
  const [isUpcomingLoading, setIsUpcomingLoading] = useState(false)

  const [daysRemaining, setDaysRemaining] = useState<number>(0)
  const renewalDate = useMemo(() => new Date("2026-02-15T00:00:00.000Z"), [])

  useEffect(() => {
    const calculate = () => {
      const now = new Date()
      const timeDiff = renewalDate.getTime() - now.getTime()
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24))
      setDaysRemaining(Math.max(0, daysDiff))
    }

    calculate()

    const id = window.setInterval(calculate, 1000 * 60 * 60)
    return () => window.clearInterval(id)
  }, [renewalDate])

  useEffect(() => {
    const loadAutopays = async () => {
      if (activePanel !== "upcoming") return
      if (!isAuthenticated) {
        setAutopayRules([])
        return
      }

      try {
        setIsUpcomingLoading(true)
        const headers = await getWalletAuthHeaders()
        const response = await fetch("/api/autopay-rules?isActive=true&upcomingDays=60&page=1&limit=50", {
          headers,
        })
        const json = (await response.json()) as {
          success?: boolean
          data?: AutopayRule[]
          error?: { message?: string }
        }

        if (response.status === 401) {
          setAutopayRules([])
          return
        }

        if (!response.ok || !json.success || !json.data) {
          setAutopayRules([])
          return
        }

        setAutopayRules(json.data)
      } catch {
        setAutopayRules([])
      } finally {
        setIsUpcomingLoading(false)
      }
    }

    void loadAutopays()
  }, [activePanel, getWalletAuthHeaders, isAuthenticated])

  const upcomingAutopays = useMemo(() => {
    return [...autopayRules]
      .sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime())
      .slice(0, 8)
  }, [autopayRules])

  const visibleAlerts = useMemo(() => {
    return alerts.filter((a) => !a.dismissed).slice(0, 10)
  }, [alerts])

  const handleOpen = (key: PanelKey) => {
    setIsCollapsed(false)
    setActivePanel((prev) => (prev === key ? null : key))
  }

  const handleCollapse = () => {
    setActivePanel(null)
    setIsCollapsed(true)
  }

  const handleExpand = () => {
    setIsCollapsed(false)
  }

  const sheetTitle = useMemo(() => {
    switch (activePanel) {
      case "assistant":
        return "Chat Assistant"
      case "sheets":
        return "Sheets"
      case "wallets":
        return "Wallets"
      case "accounts":
        return "Accounts"
      case "budgets":
        return "Budgets"
      case "goals":
        return "Goals"
      case "upcoming":
        return "Upcoming"
      case "alerts":
        return "Alerts"
      case "renewal":
        return "Subscription"
      default:
        return ""
    }
  }, [activePanel])

  const handleAddSheet = () => {
    setAddName("")
    setAddViewMode("monthly")
    setAddDialogOpen(true)
  }

  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [sheetToRename, setSheetToRename] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [sheetToDelete, setSheetToDelete] = useState<string | null>(null)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [addName, setAddName] = useState("")
  const [addViewMode, setAddViewMode] = useState<SheetViewMode>("monthly")

  const handleRenameSheet = (id: string) => {
    const current = sheetsStore.sheets.find((s) => s.id === id)
    setSheetToRename(id)
    setRenameValue(current?.name ?? "")
    setRenameDialogOpen(true)
  }

  const handleDeleteSheet = (id: string) => {
    setSheetToDelete(id)
    setDeleteDialogOpen(true)
  }

  const submitRename = () => {
    if (!sheetToRename) return
    if (!renameValue.trim()) {
      setRenameDialogOpen(false)
      return
    }
    sheetsStore.renameSheet(sheetToRename, renameValue.trim())
    setRenameDialogOpen(false)
    setSheetToRename(null)
  }

  const confirmDelete = () => {
    if (!sheetToDelete) return
    sheetsStore.deleteSheet(sheetToDelete)
    setSheetToDelete(null)
    setDeleteDialogOpen(false)
  }

  const submitAdd = () => {
    const name = addName.trim() || `Sheet ${sheetsStore.sheets.length + 1}`
    const newId = sheetsStore.addSheet({ name, viewMode: addViewMode })
    sheetsStore.setActiveSheetId(newId)
    setAddDialogOpen(false)
  }

  const handleSetView = (view: SheetViewMode) => {
    if (!activeSheet) return
    sheetsStore.setViewMode(activeSheet.id, view)
  }

  return (
    <TooltipProvider delayDuration={80}>
      <Sheet open={activePanel !== null} onOpenChange={(open) => (!open ? setActivePanel(null) : undefined)}>
        <div className="fixed inset-x-0 bottom-0 z-[6] pointer-events-none" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-6"
            style={{ background: "linear-gradient(to top, hsl(var(--primary) / 0.12), transparent)" }}
          />

          {/* Hover affordance when collapsed */}
          <div className="pointer-events-auto flex w-full justify-end pr-2 pb-0">
            <div className="group relative">
              <button
                type="button"
                onClick={handleExpand}
                className={cn(
                  "mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground transition",
                  "shadow-sm border border-border/50",
                  isCollapsed ? "opacity-70 group-hover:opacity-100" : "opacity-0 pointer-events-none",
                )}
                aria-label="Expand quick nav"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              {isCollapsed && (
                <div className="pointer-events-none absolute inset-x-[-32px] -top-4 h-4 rounded-full bg-gradient-to-t from-background/40 to-transparent opacity-0 group-hover:opacity-100 transition" />
              )}
            </div>
          </div>

          <div
            className={cn(
              "pointer-events-auto w-full transition-transform duration-300 ease-out",
              isCollapsed ? "translate-y-full" : "translate-y-0",
            )}
          >
            <div
              className={cn("flex flex-col items-end pr-2")}
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 4px)" }}
            >
              <div
                className={cn(
                  "flex h-8 items-center justify-between rounded-xl bg-background/90 backdrop-blur",
                  "shadow-[0_-6px_20px_-16px_rgba(0,0,0,0.35)]",
                  "px-1.5",
                )}
              >
                <div className="flex items-center gap-0.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={handleCollapse}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-border/60 bg-background/90 text-muted-foreground shadow-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[44px] min-w-[44px]"
                        aria-label="Collapse quick nav"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Collapse</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => handleOpen("renewal")}
                        className={cn(
                          "group relative grid h-8 w-8 place-items-center rounded-lg min-h-[44px] min-w-[44px]",
                          "text-muted-foreground transition-colors hover:text-foreground",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          activePanel === "renewal" && "bg-muted/70 text-foreground",
                        )}
                        aria-label="Subscription renewal"
                      >
                        <Crown className={cn("h-4 w-4", daysRemaining <= 7 ? "text-orange-500" : "text-muted-foreground")} />
                        {daysRemaining <= 7 && (
                          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-orange-500" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Renewal</TooltipContent>
                  </Tooltip>
                </div>

                <div className="flex items-center gap-0.5">
                  <div className="flex flex-row-reverse items-center gap-0.5">
                    {RIGHT_ITEMS.map(({ key, label, Icon }) => (
                      <Tooltip key={key}>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={() => handleOpen(key)}
                            className={cn(
                              "group relative grid h-8 w-8 place-items-center rounded-lg min-h-[44px] min-w-[44px]",
                              "text-muted-foreground transition-all",
                              "hover:bg-muted/70 hover:text-foreground",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              activePanel === key && "bg-muted/80 text-foreground",
                            )}
                            aria-label={label}
                          >
                            <Icon className="h-4 w-4" />
                            {key === "alerts" && unreadCount > 0 && (
                              <span className="absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                                {unreadCount > 99 ? "99+" : unreadCount}
                              </span>
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top">{label}</TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SheetContent
          side="floating-bottom"
          hideOverlay
          className={cn(
            "rounded-3xl border-border/70 p-0",
            "h-[min(60vh,560px)]",
          )}
          style={{
            inset: "auto 1.25rem 3.5rem auto",
            width: "min(clamp(320px, 38vw, 640px), calc(100% - 2.5rem))",
            transform: "none",
          }}
        >
          <div className="flex h-full flex-col">
            <div className="px-5 pt-4">
              <SheetHeader className="space-y-1 text-left">
                <SheetTitle className="text-base font-semibold">{sheetTitle}</SheetTitle>
              </SheetHeader>
            </div>

            <div className="flex-1 overflow-auto px-4 pb-2.5 pt-4">
              {activePanel === "assistant" && (
                <div className="mx-auto w-full max-w-3xl">
                  <FinancialAssistantPanel onRequestClose={() => setActivePanel(null)} />
                </div>
              )}

              {activePanel === "sheets" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Sheets</CardTitle>
                      <CardDescription>Switch sheets or add a new one</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {sheetsStore.sheets.map((sheet) => {
                          const isActive = sheet.id === sheetsStore.activeSheetId
                          return (
                            <div key={sheet.id} className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/80 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  sheetsStore.setActiveSheetId(sheet.id)
                                  setSheetPreviewOpen(true)
                                }}
                                className={cn(
                                  "whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium transition",
                                  isActive
                                    ? "bg-primary/10 text-primary shadow-sm"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                                aria-pressed={isActive}
                              >
                                {sheet.name}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRenameSheet(sheet.id)}
                                className="rounded-full p-1 text-muted-foreground transition hover:text-foreground"
                                aria-label={`Rename ${sheet.name}`}
                              >
                                <span className="text-[11px] font-semibold">✎</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSheet(sheet.id)}
                                className="rounded-full p-1 text-muted-foreground transition hover:text-destructive"
                                aria-label={`Delete ${sheet.name}`}
                              >
                                <span className="text-[11px] font-semibold">×</span>
                              </button>
                            </div>
                          )
                        })}
                        <button
                          type="button"
                          onClick={handleAddSheet}
                          className="inline-flex items-center gap-1 rounded-full border border-dashed border-border/70 px-3 py-1 text-sm font-medium text-foreground transition hover:border-primary/60 hover:text-primary"
                        >
                          <Plus className="h-4 w-4" />
                          Add sheet
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted-foreground">View mode</span>
                        <div className="inline-flex rounded-full border border-border/70 bg-background/80 p-1">
                          {(["monthly", "yearly"] as SheetViewMode[]).map((mode) => {
                            const isActive = activeSheet?.viewMode === mode
                            return (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => handleSetView(mode)}
                                className={cn(
                                  "rounded-full px-3 py-1 text-sm font-medium capitalize transition",
                                  isActive
                                    ? "bg-primary/10 text-primary shadow-sm"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                                aria-pressed={isActive}
                              >
                                {mode}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="space-y-3 rounded-2xl border border-dashed border-border/60 bg-background/60 p-4 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-muted-foreground">Active sheet</div>
                          <div className="font-semibold text-foreground">{activeSheet?.name ?? "None"}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {activeSheet
                            ? `View: ${activeSheet.viewMode === "monthly" ? "Monthly" : "Yearly"}`
                            : "Create a sheet to get started."}
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <Card className="border-border/50 bg-card/70">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm">{activeSheet?.viewMode === "yearly" ? "Yearly" : "Monthly"} overview</CardTitle>
                            <CardDescription>Placeholder for {activeSheet?.viewMode ?? "monthly"} data.</CardDescription>
                          </CardHeader>
                          <CardContent className="text-sm text-muted-foreground">
                            Connect real metrics (budgets, balances, KPIs) here.
                          </CardContent>
                        </Card>

                        <Card className="border-border/50 bg-card/70">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Actions</CardTitle>
                            <CardDescription>Hook up save/export once backend is ready.</CardDescription>
                          </CardHeader>
                          <CardContent className="text-sm text-muted-foreground space-y-1">
                            <div>• Create sheets for Monthly or Yearly planning.</div>
                            <div>• Rename or delete to organize.</div>
                            <div>• Switch view mode to change layout.</div>
                          </CardContent>
                        </Card>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "wallets" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Crypto wallets</CardTitle>
                      <CardDescription>Manage crypto wallets and addresses</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {cryptoWallets.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No crypto wallets yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {cryptoWallets.slice(0, 8).map((w) => (
                            <div key={w.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border/50 bg-background/60 p-4">
                              <div>
                                <p className="text-sm font-semibold">{w.name}</p>
                                <p className="text-xs text-muted-foreground">{w.type}{w.network ? ` • ${w.network}` : ""}</p>
                                {w.address && (
                                  <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                                    {w.address.slice(0, 6)}...{w.address.slice(-4)}
                                  </p>
                                )}
                              </div>
                              <p className="text-sm font-semibold">
                                {w.balance.toLocaleString("en-US", { style: "currency", currency: settings.currency })}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Fiat accounts</CardTitle>
                      <CardDescription>Linked checking, savings, and credit accounts</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {accounts.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No fiat accounts yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {accounts.slice(0, 8).map((a) => (
                            <div key={a.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-background/60 p-4">
                              <div>
                                <p className="text-sm font-semibold">{a.name}</p>
                                <p className="text-xs text-muted-foreground">{a.type}{a.institution ? ` • ${a.institution}` : ""}</p>
                              </div>
                              <p className="text-sm font-semibold">
                                {a.balance.toLocaleString("en-US", { style: "currency", currency: settings.currency })}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                      <LinkButton href="/accounts" variant="outline" className="w-full">
                        Open accounts
                      </LinkButton>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "accounts" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Accounts</CardTitle>
                      <CardDescription>View and edit accounts linked to your transactions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {accounts.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No accounts available.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {accounts.slice(0, 10).map((a) => {
                            const txCount = transactions.filter((t) => t.accountId === a.id).length
                            return (
                              <div key={a.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-background/60 p-4">
                                <div>
                                  <p className="text-sm font-semibold">{a.name}</p>
                                  <p className="text-xs text-muted-foreground">{txCount} transactions</p>
                                </div>
                                <p className="text-sm font-semibold">
                                  {a.balance.toLocaleString("en-US", { style: "currency", currency: settings.currency })}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                      <div className="grid gap-2 sm:grid-cols-2">
                        <LinkButton href="/accounts" variant="outline" className="w-full">
                          Manage accounts
                        </LinkButton>
                        <LinkButton href="/transactions" className="w-full">
                          View transactions
                        </LinkButton>
                      </div>
                    </CardContent>
                  </Card>

                  {cryptoAssets.length > 0 && (
                    <Card className="border-border/60 bg-card/80">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Crypto holdings</CardTitle>
                        <CardDescription>Assets tracked per wallet</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {cryptoAssets.slice(0, 10).map((asset) => (
                          <div key={asset.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-background/60 p-4">
                            <div>
                              <p className="text-sm font-semibold">{asset.name}</p>
                              <p className="text-xs text-muted-foreground">{asset.symbol.toUpperCase()} • {asset.network}</p>
                            </div>
                            <p className="text-sm font-semibold">
                              {asset.usdValue.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                            </p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {activePanel === "budgets" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Budgets</CardTitle>
                      <CardDescription>Set and monitor budgets with alerts for upcoming expenses</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {budgets.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No budgets configured.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {budgets.slice(0, 10).map((b) => {
                            const category = categories.find((c) => c.id === b.categoryId)
                            const spent = transactions
                              .filter((t) => t.categoryId === b.categoryId && t.amount < 0)
                              .reduce((sum, t) => sum + Math.abs(t.amount), 0)
                            const pct = b.amount > 0 ? Math.min(100, (spent / b.amount) * 100) : 0
                            const isOver = spent > b.amount && b.amount > 0

                            return (
                              <div key={b.id} className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-semibold">{category?.name || "Budget"}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {spent.toLocaleString("en-US", { style: "currency", currency: settings.currency })} of {b.amount.toLocaleString("en-US", { style: "currency", currency: settings.currency })}
                                    </p>
                                  </div>
                                  <p className={cn("text-sm font-semibold", isOver ? "text-destructive" : "text-foreground")}>{pct.toFixed(0)}%</p>
                                </div>
                                <div className="mt-3 h-2 w-full rounded-full bg-muted/60">
                                  <div
                                    className={cn("h-2 rounded-full", isOver ? "bg-destructive" : "bg-primary")}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <LinkButton href="/budget" className="w-full">
                        Open budget
                      </LinkButton>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "goals" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Goals</CardTitle>
                      <CardDescription>Track progress across individual and family goals</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {goals.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No goals yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {goals.slice(0, 8).map((g) => {
                            const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0
                            return (
                              <div key={g.id} className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-semibold">{g.name}</p>
                                    <p className="text-xs text-muted-foreground">{g.category}</p>
                                  </div>
                                  <p className="text-sm font-semibold">{pct.toFixed(0)}%</p>
                                </div>
                                <div className="mt-3 h-2 w-full rounded-full bg-muted/60">
                                  <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                      <LinkButton href="/goals" className="w-full">
                        Open goals
                      </LinkButton>
                    </CardContent>
                  </Card>

                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Family members</CardTitle>
                      <CardDescription>Linked from Family Members API</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <LinkButton href="/family" variant="outline" className="w-full">
                        Open family
                      </LinkButton>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "upcoming" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Scheduled autopays</CardTitle>
                      <CardDescription>Upcoming payments and recurring items</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {!isAuthenticated ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          Connect your wallet to load upcoming autopays.
                        </div>
                      ) : isUpcomingLoading ? (
                        <div className="rounded-2xl border border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          Loading upcoming items…
                        </div>
                      ) : upcomingAutopays.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No autopays scheduled yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {upcomingAutopays.map((rule) => {
                            const account = accounts.find((a) => a.id === rule.accountId)
                            const category = categories.find((c) => c.id === rule.categoryId)

                            return (
                              <div key={rule.id} className="rounded-2xl border border-border/50 bg-background/60 p-4">
                                <p className="text-sm font-semibold">{rule.name}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {new Date(rule.nextDate).toLocaleDateString()} • {account?.name || "Account"} • {category?.name || "Category"}
                                </p>
                                <p className="mt-3 text-sm font-semibold">
                                  {(-Math.abs(rule.amount)).toLocaleString("en-US", {
                                    style: "currency",
                                    currency: settings.currency,
                                  })}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <LinkButton href="/transactions" className="w-full">
                        Open transactions
                      </LinkButton>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "alerts" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Alerts</CardTitle>
                      <CardDescription>Low balances, budget overruns, and family-related updates</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {visibleAlerts.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground">
                          No alerts yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {visibleAlerts.map((a) => (
                            <div key={a.id} className="rounded-2xl border border-border/50 bg-background/60 p-4">
                              <p className="text-sm font-semibold">{a.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">{a.message}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <LinkButton href="/alerts" className="w-full">
                        Open alerts
                      </LinkButton>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activePanel === "renewal" && (
                <div className="mx-auto w-full max-w-3xl space-y-4">
                  <Card className="border-border/60 bg-card/80">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Subscription renewal</CardTitle>
                      <CardDescription>Small reminder with payment options and renewal details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
                        <p className="text-sm font-semibold">{daysRemaining} day{daysRemaining === 1 ? "" : "s"} remaining</p>
                        <p className="mt-1 text-xs text-muted-foreground">Renewal date: {renewalDate.toLocaleDateString()}</p>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <LinkButton href="/profile?tab=billing">
                          Renew / manage
                        </LinkButton>
                        <LinkButton href="/help" variant="outline">
                          Billing support
                        </LinkButton>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent hideOverlay className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename sheet</DialogTitle>
            <DialogDescription>Give this sheet a clear, memorable name.</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="e.g. 2025 Planning"
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitRename} disabled={!renameValue.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent hideOverlay className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete sheet?</DialogTitle>
            <DialogDescription>This action will remove the sheet from your list. You can add a new one anytime.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <BaseDialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <BaseDialogContent hideOverlay className="max-w-sm">
          <BaseDialogHeader>
            <BaseDialogTitle>Create a new sheet</BaseDialogTitle>
            <DialogDescription>Name your sheet and choose a view mode.</DialogDescription>
          </BaseDialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">New name</label>
            <Input
                autoFocus
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
                placeholder="e.g. 2026 Budget"
              />
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">View mode</label>
              <div className="inline-flex rounded-full border border-border/70 bg-background/80 p-1">
                {(["monthly", "yearly"] as SheetViewMode[]).map((mode) => {
                  const isActive = addViewMode === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAddViewMode(mode)}
                      className={cn(
                        "rounded-full px-3 py-1 text-sm font-medium capitalize transition",
                        isActive ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
                      )}
                      aria-pressed={isActive}
                    >
                      {mode}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitAdd}>Create</Button>
          </DialogFooter>
        </BaseDialogContent>
      </BaseDialog>

      <Dialog open={sheetPreviewOpen} onOpenChange={setSheetPreviewOpen}>
        <DialogContent className="max-w-6xl w-full gap-4 p-0">
          <DialogHeader className="border-b border-border/60 px-6 py-4">
            <DialogTitle className="flex items-center justify-between gap-3 text-lg">
              <span>{activeSheet?.name ?? "Sheet"}</span>
              <div className="inline-flex rounded-full border border-border/70 bg-background/80 p-1">
                {(["monthly", "yearly"] as SheetViewMode[]).map((mode) => {
                  const isActive = activeSheet?.viewMode === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSetView(mode)}
                      className={cn(
                        "rounded-full px-3 py-1 text-sm font-medium capitalize transition",
                        isActive ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
                      )}
                      aria-pressed={isActive}
                    >
                      {mode}
                    </button>
                  )
                })}
              </div>
            </DialogTitle>
          </DialogHeader>
          <div className="h-[70vh] overflow-y-auto px-6 pb-6">
            {activeSheet?.viewMode === "yearly" ? <BudgetYearlySpreadsheet variant="overview-only" /> : <BudgetMonthly />}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
