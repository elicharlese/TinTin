"use client"

import { CorporateAccount } from "@/components/corporate-accounts-page"
import { KanbanBoard, KanbanColumn, KanbanItem } from "@/components/ui/kanban-board"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Mail, Phone, Building, Wallet, CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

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

const statusConfig = {
  'Pending': { color: 'bg-yellow-50 border-yellow-200', icon: Clock },
  'Active': { color: 'bg-green-50 border-green-200', icon: CheckCircle },
  'Inactive': { color: 'bg-orange-50 border-orange-200', icon: AlertTriangle },
  'Closed': { color: 'bg-red-50 border-red-200', icon: XCircle },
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
    color: config.color,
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
      <Card className="p-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-3 w-3 text-muted-foreground" />
            <span className="truncate">{account.email}</span>
          </div>

          {account.company && (
            <div className="flex items-center gap-2 text-sm">
              <Building className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{account.company}</span>
            </div>
          )}

          {account.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              <span>{account.phone}</span>
            </div>
          )}

          {account.wallet_address && (
            <div className="flex items-center gap-2 text-sm">
              <Wallet className="h-3 w-3 text-muted-foreground" />
              <span className="font-mono truncate">
                {account.wallet_address.slice(0, 6)}...{account.wallet_address.slice(-4)}
              </span>
            </div>
          )}

          {/* Todo Progress Indicator */}
          {todoProgress.total > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Tasks</span>
                <span className="text-muted-foreground">{todoProgress.completed}/{todoProgress.total}</span>
              </div>
              <Progress value={todoProgress.percentage} className="h-1" />
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t">
            <Badge variant="outline" className="text-xs">
              {account.account_id}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(account.created_at).toLocaleDateString()}
            </span>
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