"use client"

import { CorporateAccount } from "@/components/pages/corporate-accounts-page"
import { KanbanBoard, KanbanColumn, KanbanItem } from "@/components/ui/kanban-board"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Mail, Phone, Building, Wallet, CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface CorporateAccountsKanbanBoardProps {
  accounts: CorporateAccount[]
  onUpdateAccount: (id: string, updates: Partial<CorporateAccount>) => void
  onDeleteAccount: (id: string) => void
  onEditAccount?: (account: CorporateAccount) => void
  toast?: (options: { title: string; description?: string; variant?: "default" | "destructive" }) => void
}

// Extend KanbanItem for CorporateAccount
interface CorporateAccountItem extends KanbanItem {
  account: CorporateAccount
}

const statusConfig: Record<CorporateAccount['status'], {
  surface: string
  accent: string
  badgeClass: string
  description: string
  icon: React.ComponentType<any>
}> = {
  Pending: {
    surface: "bg-gradient-to-b from-amber-50/80 to-amber-100/40 border-amber-100/70",
    accent: "bg-amber-200/30",
    badgeClass: "bg-amber-100/70 text-amber-900 border-amber-200/80",
    description: "Awaiting onboarding & KYC",
    icon: Clock,
  },
  Active: {
    surface: "bg-gradient-to-b from-emerald-50/80 to-emerald-100/40 border-emerald-100/70",
    accent: "bg-emerald-200/20",
    badgeClass: "bg-emerald-100/80 text-emerald-900 border-emerald-200/80",
    description: "Billing & transacting",
    icon: CheckCircle,
  },
  Inactive: {
    surface: "bg-gradient-to-b from-orange-50/80 to-orange-100/40 border-orange-100/70",
    accent: "bg-orange-200/30",
    badgeClass: "bg-orange-100/80 text-orange-900 border-orange-200/70",
    description: "Monitor re-engagement",
    icon: AlertTriangle,
  },
  Closed: {
    surface: "bg-gradient-to-b from-rose-50/80 to-rose-100/40 border-rose-100/70",
    accent: "bg-rose-200/30",
    badgeClass: "bg-rose-100/70 text-rose-900 border-rose-200/60",
    description: "Archived & offboarded",
    icon: XCircle,
  },
}

export function CorporateAccountsKanbanBoard({
  accounts,
  onUpdateAccount,
  onDeleteAccount,
  onEditAccount,
  toast
}: CorporateAccountsKanbanBoardProps) {

  // Transform accounts to KanbanItem format
  const kanbanItems: CorporateAccountItem[] = accounts.map(account => ({
    id: account.id,
    title: account.name,
    description: account.company || undefined,
    status: account.status,
    metadata: {
      email: account.email,
      phone: account.phone,
      wallet: account.wallet_address,
      accountId: account.account_id,
      createdAt: account.created_at,
      todos: account.todos
    },
    account
  }))

  // Create columns
  const columns: KanbanColumn<CorporateAccountItem>[] = Object.entries(statusConfig).map(([status, config]) => ({
    id: status,
    title: status,
    color: config.surface,
    accent: config.accent,
    description: config.description,
    badgeClass: config.badgeClass,
    icon: config.icon,
    items: kanbanItems.filter(item => item.status === status)
  }))

  // Custom item renderer
  const renderAccountItem = (item: CorporateAccountItem) => {
    const account = item.account
    const getTodoProgress = (todos: any[]) => {
      if (!todos || todos.length === 0) return { completed: 0, total: 0, percentage: 0 }
      const completed = todos.filter((todo: any) => todo.completed).length
      const total = todos.length
      const percentage = total > 0 ? (completed / total) * 100 : 0
      return { completed, total, percentage }
    }

    const todoProgress = getTodoProgress(account.todos || [])

    return (
      <Card className="group border border-border/30 bg-card/90 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.25)] ring-1 ring-white/5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold leading-tight text-foreground">{account.name}</p>
              <p className="text-xs text-muted-foreground">{account.company || 'Unassigned enterprise'}</p>
            </div>
            <Badge variant="outline" className="rounded-full border-border/50 bg-background/70 text-[11px]">
              {account.account_id}
            </Badge>
          </div>

          <div className="space-y-2 rounded-2xl border border-border/30 bg-muted/10 p-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-primary" />
              <span className="truncate">{account.email}</span>
            </div>
            {account.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary" />
                <span>{account.phone}</span>
              </div>
            )}
            {account.wallet_address && (
              <div className="flex items-center gap-2 font-mono text-xs">
                <Wallet className="h-3.5 w-3.5 text-primary" />
                <span className="truncate">{account.wallet_address.slice(0, 6)}...{account.wallet_address.slice(-4)}</span>
              </div>
            )}
          </div>

          {/* Todo Progress Indicator */}
          {todoProgress.total > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-muted-foreground">
                <span>Tasks</span>
                <span>{todoProgress.completed}/{todoProgress.total}</span>
              </div>
              <Progress value={todoProgress.percentage} className="h-1.5 bg-background/40" />
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border/30 pt-3 text-xs text-muted-foreground">
            <span>{new Date(account.created_at).toLocaleDateString()}</span>
            <Button variant="ghost" size="sm" className="h-6 px-2 text-[11px] opacity-0 transition group-hover:opacity-100" onClick={() => onEditAccount?.(account)}>
              Manage
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  const handleItemMove = (itemId: string, fromColumnId: string, toColumnId: string) => {
    const newStatus = toColumnId as CorporateAccount['status']
    onUpdateAccount(itemId, { status: newStatus })
  }

  const handleItemEdit = (item: CorporateAccountItem) => {
    onEditAccount?.(item.account)
  }

  const handleItemDelete = (itemId: string) => {
    onDeleteAccount(itemId)
  }

  return (
    <KanbanBoard
      columns={columns}
      onItemMove={handleItemMove}
      onItemEdit={handleItemEdit}
      onItemDelete={handleItemDelete}
      renderItem={renderAccountItem}
      searchPlaceholder="Search accounts..."
      filterOptions={[
        { value: 'Pending', label: 'Pending' },
        { value: 'Active', label: 'Active' },
        { value: 'Inactive', label: 'Inactive' },
        { value: 'Closed', label: 'Closed' }
      ]}
      sortOptions={[
        { value: 'name', label: 'Name' },
        { value: 'date', label: 'Date Created' }
      ]}
      toast={toast}
    />
  )
}