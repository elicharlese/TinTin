"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Plus, Sparkles, FolderKanban, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

const PROPOSAL_STATUSES = ["draft", "in review", "approved", "sent"] as const

type ProposalStatus = (typeof PROPOSAL_STATUSES)[number]

type Proposal = {
  id: string
  title: string
  company: string
  amount: string
  owner: string
  status: ProposalStatus
  updatedAt: string
}

const MOCK_PROPOSALS: Proposal[] = []

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const parseAmount = (value: string) => {
  const numericValue = Number.parseFloat(value.replace(/[^0-9.-]/g, ""))
  return Number.isFinite(numericValue) ? numericValue : 0
}

const statusStyles: Record<ProposalStatus, string> = {
  draft: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  "in review": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  sent: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
}

export function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>(MOCK_PROPOSALS)
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "all">("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const statusBreakdown = useMemo(() => {
    return PROPOSAL_STATUSES.reduce(
      (acc, status) => {
        const items = proposals.filter((proposal) => proposal.status === status)
        acc.counts[status] = items.length
        acc.amounts[status] = items.reduce((sum, proposal) => sum + parseAmount(proposal.amount), 0)
        return acc
      },
      {
        counts: {} as Record<ProposalStatus, number>,
        amounts: {} as Record<ProposalStatus, number>,
      },
    )
  }, [proposals])

  const insights = useMemo(() => {
    const totalValue = proposals.reduce((sum, proposal) => sum + parseAmount(proposal.amount), 0)
    const draftsToSend = statusBreakdown.counts?.draft ?? 0
    const lastTouch = proposals
      .toSorted((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .at(0)?.updatedAt

    return [
      {
        label: "Total pipeline",
        value: currencyFormatter.format(totalValue),
        helper: `${proposals.length} proposal${proposals.length === 1 ? "" : "s"}`,
        icon: FolderKanban,
      },
      {
        label: "Drafts to send",
        value: draftsToSend.toString(),
        helper: statusBreakdown.amounts?.draft
          ? currencyFormatter.format(statusBreakdown.amounts.draft)
          : "No drafts yet",
        icon: Sparkles,
      },
      {
        label: "Recent activity",
        value: lastTouch ?? "—",
        helper: "Latest update",
        icon: ArrowUpRight,
      },
    ]
  }, [statusBreakdown, proposals])

  const filteredProposals = useMemo(() => {
    return proposals.filter((proposal) => {
      const matchesStatus = statusFilter === "all" || proposal.status === statusFilter
      const matchesSearch = proposal.title.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [statusFilter, searchTerm, proposals])

  const handleCreateProposal = (proposal: Proposal) => {
    setProposals((prev) => [proposal, ...prev])
  }

  return (
    <div className="p-6 space-y-6 text-foreground">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Proposals</h1>
          <p className="text-muted-foreground">
            Manage fundraising proposals, track ownership, and keep your pipeline moving.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ProposalStatus | "all")}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {PROPOSAL_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Search proposals"
            className="w-full sm:w-[240px]"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <Button className="whitespace-nowrap" onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New proposal
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {insights.map((insight) => (
          <Card key={insight.label} className="border-border/40 bg-gradient-to-b from-background to-muted/30 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <insight.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{insight.label}</p>
                <p className="text-2xl font-semibold text-foreground">{insight.value}</p>
                <p className="text-sm text-muted-foreground">{insight.helper}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-2xl border border-border/60 bg-background/80 p-4 shadow-sm">
        <p className="mb-3 text-sm font-medium text-muted-foreground">Quick filters</p>
        <div className="flex flex-wrap gap-2">
          {(["all", ...PROPOSAL_STATUSES] as const).map((status) => {
            const isActive = statusFilter === status
            const label = status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)
            const count = status === "all" ? MOCK_PROPOSALS.length : statusBreakdown.counts?.[status] ?? 0

            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition",
                  isActive
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-transparent bg-muted/60 text-muted-foreground hover:border-border/60 hover:text-foreground",
                )}
              >
                <span>{label}</span>
                <span className="rounded-full bg-background/80 px-2 py-0.5 text-xs font-semibold text-foreground">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {filteredProposals.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProposals.map((proposal) => (
            <Card key={proposal.id} className="relative overflow-hidden border-border/40 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-emerald-400 to-amber-300" />
              <CardHeader className="space-y-1 pb-4 pt-5">
                <CardTitle className="text-xl font-semibold">{proposal.title}</CardTitle>
                <CardDescription>{proposal.company}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Owner</span>
                  <span className="font-medium text-foreground">{proposal.owner}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="text-lg font-semibold text-foreground">{proposal.amount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Updated</span>
                  <span className="text-foreground">{proposal.updatedAt}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Badge className={statusStyles[proposal.status]}>{proposal.status}</Badge>
                  <Button variant="ghost" size="sm">
                    View details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-border/60 bg-background/80">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-semibold text-foreground">No proposals yet</p>
              <p className="text-sm text-muted-foreground">
                Start by creating a proposal to visualize owners, statuses, and raise amounts in one place.
              </p>
            </div>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create proposal
            </Button>
          </CardContent>
        </Card>
      )}

      <CreateProposalSheet
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreate={handleCreateProposal}
      />
    </div>
  )
}

interface CreateProposalSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (proposal: Proposal) => void
}

function CreateProposalSheet({ open, onOpenChange, onCreate }: CreateProposalSheetProps) {
  const [title, setTitle] = useState("")
  const [company, setCompany] = useState("")
  const [amount, setAmount] = useState("")
  const [owner, setOwner] = useState("")
  const [status, setStatus] = useState<ProposalStatus>("draft")
  const [updatedAt, setUpdatedAt] = useState(() => new Date().toISOString().split("T")[0])

  const resetForm = () => {
    setTitle("")
    setCompany("")
    setAmount("")
    setOwner("")
    setStatus("draft")
    setUpdatedAt(new Date().toISOString().split("T")[0])
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedAmount = parseAmount(amount)
    const formattedAmount = currencyFormatter.format(parsedAmount)
    const formattedDate = new Date(updatedAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })

    onCreate({
      id: crypto.randomUUID(),
      title,
      company,
      amount: formattedAmount,
      owner,
      status,
      updatedAt: formattedDate,
    })

    resetForm()
    onOpenChange(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          resetForm()
        }
        onOpenChange(next)
      }}
    >
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Create proposal</SheetTitle>
          <SheetDescription>Capture a new deal, assign an owner, and keep the pipeline updated.</SheetDescription>
        </SheetHeader>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="proposal-title">Proposal title</Label>
            <Input
              id="proposal-title"
              placeholder="Series B raise for Finch"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proposal-company">Company</Label>
            <Input
              id="proposal-company"
              placeholder="Finch Inc."
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="proposal-amount">Target raise</Label>
              <Input
                id="proposal-amount"
                type="number"
                min="0"
                step="100000"
                placeholder="5000000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proposal-owner">Owner</Label>
              <Input
                id="proposal-owner"
                placeholder="e.g., Maya Patel"
                value={owner}
                onChange={(event) => setOwner(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as ProposalStatus)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {PROPOSAL_STATUSES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="proposal-updated">Last update</Label>
              <Input
                id="proposal-updated"
                type="date"
                value={updatedAt}
                onChange={(event) => setUpdatedAt(event.target.value)}
                required
              />
            </div>
          </div>

          <SheetFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Plus className="mr-2 h-4 w-4" />
              Create proposal
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
