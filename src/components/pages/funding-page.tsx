"use client"

import { useMemo, useState } from "react"
import { format, parseISO } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/Icon"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart,
  BarChart2,
  Bitcoin,
  Briefcase,
  CalendarDays,
  Copy,
  DollarSign,
  Download,
  Edit,
  Filter,
  Landmark,
  Layers,
  LineChart,
  MoreHorizontal,
  PiggyBank,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserRound,
} from "lucide-react"

type Contribution = {
  id: string
  contributor: string
  amount: number
  date: string
  type: "individual" | "institutional"
  status: "pending" | "confirmed" | "distributed"
}

type Valuation = {
  id: string
  round: string
  date: string
  preMoneyValuation: number
  postMoneyValuation: number
  raised: number
  leadInvestor: string
}

const normalizeRound = (round: string) => round.trim().toLowerCase()

const parseDateSafe = (value: string | null | undefined) => {
  if (!value) return new Date()
  const parsed = parseISO(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

const formatDateLabel = (value?: string) => format(parseDateSafe(value ?? ""), "PPP")
const formatIsoDate = (value: Date) => format(value, "yyyy-MM-dd")

const MOCK_CONTRIBUTIONS: Contribution[] = []

const MOCK_VALUATIONS: Valuation[] = []

function formatCurrency(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}

function getStatusColor(status: Contribution["status"]) {
  switch (status) {
    case "confirmed":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
    case "pending":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
    case "distributed":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
    default:
      return ""
  }
}

function createEmptyContribution(): Contribution {
  const today = new Date().toISOString().split("T")[0]
  return {
    id: "",
    contributor: "",
    amount: 0,
    date: today,
    type: "individual",
    status: "pending",
  }
}

function createEmptyValuation(): Valuation {
  const today = new Date().toISOString().split("T")[0]
  return {
    id: "",
    round: "",
    date: today,
    preMoneyValuation: 0,
    postMoneyValuation: 0,
    raised: 0,
    leadInvestor: "",
  }
}

export function FundingPage() {
  const [activeTab, setActiveTab] = useState<"contributions" | "valuations">("contributions")
  const [contributions, setContributions] = useState<Contribution[]>(MOCK_CONTRIBUTIONS)
  const [valuations, setValuations] = useState<Valuation[]>(MOCK_VALUATIONS)
  const [isContributionDialogOpen, setContributionDialogOpen] = useState(false)
  const [isValuationDialogOpen, setValuationDialogOpen] = useState(false)
  const [contributionForm, setContributionForm] = useState<Contribution>(createEmptyContribution())
  const [valuationForm, setValuationForm] = useState<Valuation>(createEmptyValuation())
  const [editingContributionId, setEditingContributionId] = useState<string | null>(null)
  const [editingValuationId, setEditingValuationId] = useState<string | null>(null)
  const [roundFilter, setRoundFilter] = useState<string>("all")
  const [valuationSort, setValuationSort] = useState<{ key: ValuationSortKey; direction: "asc" | "desc" }>({
    key: "date",
    direction: "desc",
  })

  type ValuationSortKey = "round" | "date" | "preMoneyValuation" | "postMoneyValuation" | "raised" | "leadInvestor"

  const handleContributionChange = <K extends keyof Contribution>(field: K, value: Contribution[K]) => {
    setContributionForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleValuationChange = <K extends keyof Valuation>(field: K, value: Valuation[K]) => {
    setValuationForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleContributionDialog = (entry?: Contribution) => {
    if (entry) {
      setContributionForm(entry)
      setEditingContributionId(entry.id)
    } else {
      setContributionForm(createEmptyContribution())
      setEditingContributionId(null)
    }
    setContributionDialogOpen(true)
  }

  const handleValuationDialog = (entry?: Valuation) => {
    if (entry) {
      setValuationForm(entry)
      setEditingValuationId(entry.id)
    } else {
      setValuationForm(createEmptyValuation())
      setEditingValuationId(null)
    }
    setValuationDialogOpen(true)
  }

  const closeContributionDialog = () => {
    setContributionDialogOpen(false)
    setContributionForm(createEmptyContribution())
    setEditingContributionId(null)
  }

  const closeValuationDialog = () => {
    setValuationDialogOpen(false)
    setValuationForm(createEmptyValuation())
    setEditingValuationId(null)
  }

  const handleContributionSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setContributions((prev) => {
      if (editingContributionId) {
        return prev.map((item) => (item.id === editingContributionId ? { ...contributionForm } : item))
      }

      return [
        ...prev,
        {
          ...contributionForm,
          id: crypto.randomUUID(),
        },
      ]
    })
    closeContributionDialog()
  }

  const handleValuationSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setValuations((prev) => {
      if (editingValuationId) {
        return prev.map((item) => (item.id === editingValuationId ? { ...valuationForm } : item))
      }

      return [
        ...prev,
        {
          ...valuationForm,
          id: crypto.randomUUID(),
        },
      ]
    })
    closeValuationDialog()
  }

  const totalContributions = contributions.reduce((sum, c) => sum + c.amount, 0)
  const latestValuation = valuations.length > 0 ? valuations[valuations.length - 1] : null
  const totalRaised = valuations.reduce((sum, v) => sum + v.raised, 0)
  const formatRoundLabel = (round: string) =>
    round
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  const prioritizedRounds = ["seed", "series a", "series b", "series c", "series d", "series e"]
  const highlightedSeries = new Set(["series a", "series b", "series c"])
  const roundSummaryMap = valuations.reduce<Record<string, { key: string; label: string; totalRaised: number; count: number }>>(
    (acc, valuation) => {
      const key = normalizeRound(valuation.round)
      if (!acc[key]) {
        acc[key] = {
          key,
          label: formatRoundLabel(key),
          totalRaised: 0,
          count: 0,
        }
      }
      acc[key].totalRaised += valuation.raised
      acc[key].count += 1
      return acc
    },
    {},
  )
  ;["series a", "series b", "series c"].forEach((key) => {
    if (!roundSummaryMap[key]) {
      roundSummaryMap[key] = {
        key,
        label: formatRoundLabel(key),
        totalRaised: 0,
        count: 0,
      }
    }
  })
  const roundSummaries = Object.values(roundSummaryMap).sort((a, b) => {
    const score = (key: string) => {
      const idx = prioritizedRounds.indexOf(key)
      return idx === -1 ? prioritizedRounds.length + key.charCodeAt(0) : idx
    }
    return score(a.key) - score(b.key)
  })
  const TABLE_HEADER_TEXT = "text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-100/90 dark:text-white"
  const TABLE_HEADER_BG =
    "bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100/80 dark:border-emerald-500/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] dark:shadow-[inset_0_1px_0_rgba(16,185,129,0.3)]"
  const CONTRIBUTION_GRID = "grid grid-cols-[1.2fr,0.85fr,0.9fr,0.9fr,0.9fr,0.4fr] items-center gap-3"
  const VALUATION_GRID = "grid grid-cols-[1.2fr,0.8fr,1fr,1fr,1fr,1fr,0.4fr] items-center gap-3"

  const sortedFilteredValuations = useMemo(() => {
    const dataset = roundFilter === "all" ? valuations : valuations.filter((v) => normalizeRound(v.round) === roundFilter)
    const toComparable = (valuation: Valuation, key: ValuationSortKey) => {
      switch (key) {
        case "date":
          return new Date(valuation.date).getTime()
        case "preMoneyValuation":
        case "postMoneyValuation":
        case "raised":
          return valuation[key]
        case "round":
        case "leadInvestor":
        default:
          return valuation[key].toLowerCase()
      }
    }

    return [...dataset].sort((a, b) => {
      const aValue = toComparable(a, valuationSort.key)
      const bValue = toComparable(b, valuationSort.key)

      if (typeof aValue === "number" && typeof bValue === "number") {
        return valuationSort.direction === "asc" ? aValue - bValue : bValue - aValue
      }

      return valuationSort.direction === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue))
    })
  }, [roundFilter, valuations, valuationSort])

  const toggleValuationSort = (key: ValuationSortKey) => {
    setValuationSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" }
      }
      return { key, direction: "asc" }
    })
  }

  const contributionColumns: { key: keyof Contribution | "actions"; label: string; icon: LucideIcon; align?: "left" | "right" }[] = [
    { key: "contributor", label: "Contributor", icon: UserRound },
    { key: "type", label: "Type", icon: Tag },
    { key: "amount", label: "Amount", icon: DollarSign, align: "right" },
    { key: "date", label: "Date", icon: CalendarDays },
    { key: "status", label: "Status", icon: ShieldCheck },
    { key: "actions", label: "Actions", icon: MoreHorizontal, align: "right" },
  ]

  const valuationColumns: { key: ValuationSortKey; label: string; icon: LucideIcon; align?: "left" | "right" | "center" }[] = [
    { key: "round", label: "Round", icon: Layers },
    { key: "date", label: "Date", icon: CalendarDays },
    { key: "preMoneyValuation", label: "Pre-money", icon: Landmark, align: "right" },
    { key: "postMoneyValuation", label: "Post-money", icon: LineChart, align: "right" },
    { key: "raised", label: "Raised", icon: PiggyBank, align: "right" },
    { key: "leadInvestor", label: "Lead investor", icon: Briefcase },
  ]

  return (
    <div className="p-6 space-y-6 text-foreground">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Funding</h1>
          <p className="text-muted-foreground">Track contributions and valuations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Icon name="Download" size={16} className="mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm shadow-emerald-900/5 ring-1 ring-emerald-500/10 dark:ring-emerald-400/15 dark:shadow-emerald-400/10">
          <CardHeader className="pb-2">
            <CardDescription>Total Contributions</CardDescription>
            <CardTitle className="text-2xl">{formatCurrency(totalContributions)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{contributions.length} contributors</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm shadow-emerald-900/5 ring-1 ring-emerald-500/10 dark:ring-emerald-400/15 dark:shadow-emerald-400/10">
          <CardHeader className="pb-2">
            <CardDescription>Latest Valuation</CardDescription>
            <CardTitle className="text-2xl">{latestValuation ? formatCurrency(latestValuation.postMoneyValuation) : "$0"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{latestValuation ? `${latestValuation.round} round` : "No valuations yet"}</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm shadow-emerald-900/5 ring-1 ring-emerald-500/10 dark:ring-emerald-400/15 dark:shadow-emerald-400/10">
          <CardHeader className="pb-2">
            <CardDescription>Total Raised</CardDescription>
            <CardTitle className="text-2xl">
              {formatCurrency(totalRaised)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{valuations.length} funding rounds</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 gap-2">
          <TabsTrigger value="contributions" className="flex items-center gap-2 truncate">
            <Icon name="Person" size={16} />
            <span className="truncate">Individual Contributions</span>
          </TabsTrigger>
          <TabsTrigger value="valuations" className="flex items-center gap-2 truncate">
            <Icon name="TrendingUp" size={16} />
            <span className="truncate">Total Valuations</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contributions" className="pt-6">
          <Card className="shadow-none ring-1 ring-emerald-500/10 dark:ring-emerald-400/15">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Individual Contributions</CardTitle>
                <CardDescription>All funding contributions from individuals and institutions</CardDescription>
              </div>
              <Button size="sm" onClick={() => handleContributionDialog()}>
                <Icon name="Add" size={16} className="mr-2" />
                Add Contribution
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="overflow-x-auto">
                  <div className={cn(TABLE_HEADER_BG, "rounded-2xl px-6 py-3 shadow-inner shadow-emerald-500/10 min-w-[600px]")}>
                    <div className={CONTRIBUTION_GRID}>
                      {contributionColumns.map(({ key, label, icon: IconComponent, align }) => (
                        <div
                          key={key}
                          className={cn(
                            "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-100/80",
                            align === "right" && "justify-end",
                          )}
                        >
                          <IconComponent className="h-3.5 w-3.5 opacity-70" />
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="rounded-3xl bg-background/70 shadow-inner shadow-black/5 min-w-[600px]">
                    {contributions.length === 0 ? (
                      <div className="px-6 py-10 text-center text-sm text-muted-foreground">No contributions recorded yet.</div>
                    ) : (
                      <div className="divide-y divide-emerald-500/10">
                        {contributions.map((c) => (
                          <div
                            key={c.id}
                            className={cn(
                              CONTRIBUTION_GRID,
                              "px-6 py-4 text-sm text-foreground transition hover:bg-emerald-500/5 hover:shadow-[0_10px_30px_rgba(16,185,129,0.08)]",
                            )}
                          >
                            <div className="font-semibold">{c.contributor}</div>
                            <div className="capitalize text-muted-foreground">{c.type}</div>
                            <div className="text-right font-semibold">{formatCurrency(c.amount)}</div>
                            <div className="text-muted-foreground">{formatDate(c.date)}</div>
                            <div>
                              <Badge className={cn("rounded-full px-3 py-1 text-xs font-semibold capitalize", getStatusColor(c.status))}>
                                {c.status}
                              </Badge>
                            </div>
                            <div className="flex justify-end">
                              <Button variant="ghost" size="sm" onClick={() => handleContributionDialog(c)}>
                                Edit
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="valuations" className="pt-6">
          <Card className="shadow-none ring-1 ring-emerald-500/10 dark:ring-emerald-400/15">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Total Valuations</CardTitle>
                <CardDescription>Funding rounds and company valuations over time</CardDescription>
              </div>
              <Button size="sm" onClick={() => handleValuationDialog()}>
                <Icon name="Add" size={16} className="mr-2" />
                Add Valuation
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-6 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {roundSummaries.map((round) => (
                    <div
                      key={round.key}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 shadow-[0_1px_1px_rgba(15,23,42,0.05)] dark:border-emerald-500/30 dark:bg-emerald-500/5 dark:shadow-none"
                    >
                      <p
                        className={cn(
                          "text-xs font-semibold uppercase tracking-wide text-slate-500",
                          highlightedSeries.has(round.key)
                            ? "text-emerald-600 dark:text-emerald-200"
                            : "dark:text-emerald-100/80",
                        )}
                      >
                        {round.label}
                      </p>
                      <p className="text-lg font-semibold text-slate-900 dark:text-emerald-50">{formatCurrency(round.totalRaised)}</p>
                      <p className="text-xs text-muted-foreground dark:text-emerald-100/90">
                        {round.count} {round.count === 1 ? "round" : "rounds"}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium">Filter by funding round</p>
                    <p className="text-xs text-muted-foreground">View Series A, Series B, Series C, or all rounds.</p>
                  </div>
                  <div className="w-full sm:w-56">
                    <Select value={roundFilter} onValueChange={(value) => setRoundFilter(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select round" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All rounds</SelectItem>
                        {roundSummaries.map((round) => (
                          <SelectItem key={round.key} value={round.key}>
                            {round.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="overflow-x-auto">
                  <div className={cn(TABLE_HEADER_BG, "rounded-2xl px-6 py-3 shadow-inner shadow-emerald-500/10 min-w-[800px]")}>
                    <div className={VALUATION_GRID}>
                      {valuationColumns.map(({ key, label, icon: IconComponent, align = "left" }) => {
                        const isActive = valuationSort.key === key
                        const SortIndicator = isActive ? (valuationSort.direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleValuationSort(key)}
                            className={cn(
                              "flex items-center gap-2 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 transition hover:text-primary dark:text-emerald-100/80",
                              align === "right" && "justify-end",
                            )}
                          >
                            <IconComponent className="h-3.5 w-3.5 opacity-70" />
                            <span>{label}</span>
                            <SortIndicator className={cn("h-3 w-3 opacity-60", isActive && "text-primary opacity-100")} />
                          </button>
                        )
                      })}
                      <div className="flex items-center justify-end gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-100/80">
                        <Icon name="MoreHoriz" size={14} className="opacity-70" />
                        Actions
                      </div>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="rounded-3xl bg-background/70 shadow-inner shadow-black/5 min-w-[800px]">
                    {sortedFilteredValuations.length === 0 ? (
                      <div className="px-6 py-10 text-center text-sm text-muted-foreground">No valuations recorded for this round yet.</div>
                    ) : (
                      <div className="divide-y divide-emerald-500/10">
                        {sortedFilteredValuations.map((v) => (
                          <div
                            key={v.id}
                            className={cn(
                              VALUATION_GRID,
                              "px-6 py-4 text-sm text-foreground transition hover:bg-emerald-500/5 hover:shadow-[0_12px_32px_rgba(16,185,129,0.08)]",
                            )}
                          >
                            <div className="font-semibold">{v.round}</div>
                            <div className="text-muted-foreground">{formatDate(v.date)}</div>
                            <div className="text-right font-semibold">{formatCurrency(v.preMoneyValuation)}</div>
                            <div className="text-right font-semibold">{formatCurrency(v.postMoneyValuation)}</div>
                            <div className="text-right font-semibold text-emerald-400">{formatCurrency(v.raised)}</div>
                            <div className="text-muted-foreground">{v.leadInvestor}</div>
                            <div className="flex justify-end">
                              <Button variant="ghost" size="sm" onClick={() => handleValuationDialog(v)}>
                                Edit
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isContributionDialogOpen} onOpenChange={(open) => (open ? setContributionDialogOpen(true) : closeContributionDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingContributionId ? "Edit Contribution" : "Add Contribution"}</DialogTitle>
            <DialogDescription>Capture funding coming from individual or institutional sources.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleContributionSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contributor">Contributor</Label>
              <Input
                id="contributor"
                value={contributionForm.contributor}
                onChange={(e) => handleContributionChange("contributor", e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  min={0}
                  value={contributionForm.amount}
                  onChange={(e) => handleContributionChange("amount", Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start rounded-2xl border border-white/10 bg-background/80 text-left font-normal text-sm",
                        !contributionForm.date && "text-muted-foreground",
                      )}
                    >
                      <Icon name="Calendar" size={16} className="mr-2 opacity-70" />
                      {formatDateLabel(contributionForm.date)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={parseDateSafe(contributionForm.date)}
                      onSelect={(date) => date && handleContributionChange("date", formatIsoDate(date))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={contributionForm.type} onValueChange={(value: Contribution["type"]) => handleContributionChange("type", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="institutional">Institutional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={contributionForm.status} onValueChange={(value: Contribution["status"]) => handleContributionChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="distributed">Distributed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-3 sm:justify-end sm:gap-2">
              <Button type="button" variant="outline" onClick={closeContributionDialog}>
                Cancel
              </Button>
              <Button type="submit">{editingContributionId ? "Update Contribution" : "Add Contribution"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isValuationDialogOpen} onOpenChange={(open) => (open ? setValuationDialogOpen(true) : closeValuationDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingValuationId ? "Edit Valuation" : "Add Valuation"}</DialogTitle>
            <DialogDescription>Track valuation events and the capital raised in each round.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleValuationSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="round">Round</Label>
              <Input
                id="round"
                value={valuationForm.round}
                onChange={(e) => handleValuationChange("round", e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="valuation-date">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start rounded-2xl border border-white/10 bg-background/80 text-left font-normal text-sm",
                        !valuationForm.date && "text-muted-foreground",
                      )}
                    >
                      <Icon name="Calendar" size={16} className="mr-2 opacity-70" />
                      {formatDateLabel(valuationForm.date)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={parseDateSafe(valuationForm.date)}
                      onSelect={(date) => date && handleValuationChange("date", formatIsoDate(date))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="leadInvestor">Lead Investor</Label>
                <Input
                  id="leadInvestor"
                  value={valuationForm.leadInvestor}
                  onChange={(e) => handleValuationChange("leadInvestor", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preMoney">Pre-Money Valuation</Label>
                <Input
                  id="preMoney"
                  type="number"
                  min={0}
                  value={valuationForm.preMoneyValuation}
                  onChange={(e) => handleValuationChange("preMoneyValuation", Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postMoney">Post-Money Valuation</Label>
                <Input
                  id="postMoney"
                  type="number"
                  min={0}
                  value={valuationForm.postMoneyValuation}
                  onChange={(e) => handleValuationChange("postMoneyValuation", Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="raised">Raised</Label>
                <Input
                  id="raised"
                  type="number"
                  min={0}
                  value={valuationForm.raised}
                  onChange={(e) => handleValuationChange("raised", Number(e.target.value))}
                  required
                />
              </div>
            </div>
            <DialogFooter className="gap-3 sm:justify-end sm:gap-2">
              <Button type="button" variant="outline" onClick={closeValuationDialog}>
                Cancel
              </Button>
              <Button type="submit">{editingValuationId ? "Update Valuation" : "Add Valuation"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
