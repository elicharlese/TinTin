"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { supabase as getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Progress } from "@/components/ui/progress"
import { Plus, Search, Download, Grid3X3, List, Edit, Trash2, CheckCircle, Circle, User } from "lucide-react"
import { CorporateAccountsKanbanBoard } from "@/components/kanban/corporate-accounts-kanban-board"
import { useToast } from "@/hooks/use-toast"

export interface CorporateAccount {
  id: string
  account_id: string
  name: string
  email: string
  status: 'Pending' | 'Active' | 'Inactive' | 'Closed'
  assigned_user_id?: string
  wallet_address?: string
  phone?: string
  company?: string
  notes?: string
  todos: any[]
  created_at: string
  updated_at: string
}

const createMockAccounts = (assignedUserId?: string): CorporateAccount[] => {
  const now = new Date().toISOString()
  return [
    {
      id: "mock-1",
      account_id: "ACC-001",
      name: "Atlas Holdings",
      email: "ops@atlas.com",
      status: "Active",
      assigned_user_id: assignedUserId,
      wallet_address: "0xATLAS",
      phone: "+1 (555) 111-2222",
      company: "Atlas Holdings",
      notes: "Demo corporate account",
      todos: [],
      created_at: now,
      updated_at: now,
    },
    {
      id: "mock-2",
      account_id: "ACC-002",
      name: "Zephyr Manufacturing",
      email: "finance@zephyr.io",
      status: "Pending",
      assigned_user_id: assignedUserId,
      wallet_address: "0xZEPHYR",
      phone: "+1 (555) 222-3333",
      company: "Zephyr Manufacturing",
      notes: "Awaiting KYC",
      todos: [],
      created_at: now,
      updated_at: now,
    },
  ]
}

export function CorporateAccountsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const supabaseClient = useMemo(() => (isSupabaseConfigured ? getSupabaseClient() : null), [])
  const [accounts, setAccounts] = useState<CorporateAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<CorporateAccount | null>(null)
  const [deleteAccountId, setDeleteAccountId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    account_id: '',
    name: '',
    email: '',
    phone: '',
    company: '',
    wallet_address: '',
    notes: '',
    status: 'Pending' as CorporateAccount['status']
  })

  const fetchAccounts = useCallback(async () => {
    if (!supabaseClient) {
      setAccounts(createMockAccounts(user?.id))
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      const { data, error } = await supabaseClient
        .from('corporate_accounts')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setAccounts(data || [])
    } catch (error) {
      console.error('Error fetching corporate accounts:', error)
      toast({
        title: "Error",
        description: "Failed to load accounts",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [supabaseClient, toast, user?.id])

  useEffect(() => {
    if (!user) return

    fetchAccounts()

    if (!supabaseClient) return

    // Set up real-time subscription only when Supabase is available
    const subscription = supabaseClient
      .channel('corporate_accounts_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'corporate_accounts'
      }, () => {
        fetchAccounts()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user, supabaseClient, fetchAccounts])

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         account.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         account.account_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         account.company?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || account.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const statusCounts = useMemo(() => {
    return accounts.reduce(
      (acc, account) => {
        acc.total += 1
        acc[account.status] = (acc[account.status] ?? 0) + 1
        return acc
      },
      { total: 0, Pending: 0, Active: 0, Inactive: 0, Closed: 0 } as Record<string, number>,
    )
  }, [accounts])

  const handleCreateAccount = async () => {
    if (!supabaseClient) {
      const now = new Date().toISOString()
      const mockAccount: CorporateAccount = {
        id: crypto.randomUUID?.() ?? `mock-${Date.now()}`,
        account_id: formData.account_id || `ACC-${Math.floor(Math.random() * 900 + 100)}`,
        name: formData.name || "Untitled Account",
        email: formData.email || "unknown@demo.com",
        phone: formData.phone,
        company: formData.company,
        wallet_address: formData.wallet_address,
        notes: formData.notes,
        status: formData.status,
        assigned_user_id: user?.id,
        todos: [],
        created_at: now,
        updated_at: now,
      }
      setAccounts(prev => [mockAccount, ...prev])
      setIsCreateDialogOpen(false)
      resetForm()
      toast({ title: "Demo mode", description: "Account added locally." })
      return
    }

    try {
      const { data, error } = await supabaseClient
        .from('corporate_accounts')
        .insert({
          ...formData,
          assigned_user_id: user?.id
        })
        .select()
        .single()

      if (error) throw error

      setAccounts(prev => [data, ...prev])
      setIsCreateDialogOpen(false)
      resetForm()
      toast({
        title: "Success",
        description: "Corporate account created successfully"
      })
    } catch (error) {
      console.error('Error creating account:', error)
      toast({
        title: "Error",
        description: "Failed to create account",
        variant: "destructive"
      })
    }
  }

  const handleUpdateAccount = async (id: string, updates: Partial<CorporateAccount>) => {
    if (!supabaseClient) {
      setAccounts(prev => prev.map(account => (account.id === id ? { ...account, ...updates, updated_at: new Date().toISOString() } : account)))
      toast({ title: "Demo mode", description: "Account updated locally." })
      return
    }

    try {
      const { data, error } = await supabaseClient
        .from('corporate_accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setAccounts(prev => prev.map(account => account.id === id ? data : account))
      toast({
        title: "Success",
        description: "Account updated successfully"
      })
    } catch (error) {
      console.error('Error updating account:', error)
      toast({
        title: "Error",
        description: "Failed to update account",
        variant: "destructive"
      })
    }
  }

  const handleDeleteAccount = async () => {
    if (!deleteAccountId) return

    if (!supabaseClient) {
      setAccounts(prev => prev.filter(account => account.id !== deleteAccountId))
      setDeleteAccountId(null)
      toast({ title: "Demo mode", description: "Account deleted locally." })
      return
    }

    try {
      const { error } = await supabaseClient
        .from('corporate_accounts')
        .delete()
        .eq('id', deleteAccountId)

      if (error) throw error

      setAccounts(prev => prev.filter(account => account.id !== deleteAccountId))
      setDeleteAccountId(null)
      toast({
        title: "Success",
        description: "Account deleted successfully"
      })
    } catch (error) {
      console.error('Error deleting account:', error)
      toast({
        title: "Error",
        description: "Failed to delete account",
        variant: "destructive"
      })
    }
  }

  const resetForm = () => {
    setFormData({
      account_id: '',
      name: '',
      email: '',
      phone: '',
      company: '',
      wallet_address: '',
      notes: '',
      status: 'Pending'
    })
  }

  const exportToCSV = () => {
    const headers = ['Account ID', 'Name', 'Email', 'Company', 'Phone', 'Status', 'Wallet Address', 'Created Date']
    const csvContent = [
      headers.join(','),
      ...filteredAccounts.map(account => [
        account.account_id,
        `"${account.name}"`,
        account.email,
        `"${account.company || ''}"`,
        account.phone || '',
        account.status,
        account.wallet_address || '',
        new Date(account.created_at).toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'corporate-accounts-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const getTodoProgress = (todos: any[]) => {
    if (!todos || todos.length === 0) return { completed: 0, total: 0, percentage: 0 }
    const completed = todos.filter((todo: any) => todo.completed).length
    const total = todos.length
    const percentage = total > 0 ? (completed / total) * 100 : 0
    return { completed, total, percentage }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-border/50 bg-card/60 p-6 shadow-lg md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary/80">Relationship desk</p>
          <h1 className="text-3xl font-bold leading-tight">Corporate Accounts</h1>
          <p className="text-muted-foreground">Monitor onboarding, risk, and wallet activity in one surface.</p>
        </div>
        <div className="flex gap-2 md:ml-auto md:mr-4">
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'outline'}
            size="sm"
            className="rounded-full"
            onClick={() => setViewMode('kanban')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Kanban
          </Button>
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            className="rounded-full"
            onClick={() => setViewMode('table')}
          >
            <List className="h-4 w-4 mr-2" />
            Table
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {[{
          label: 'Total relationships',
          value: statusCounts.total,
          description: 'Accounts across every stage',
        }, {
          label: 'Active enterprises',
          value: statusCounts.Active,
          description: 'Billing and transacting',
        }, {
          label: 'Pending onboarding',
          value: statusCounts.Pending,
          description: 'Need contract/KYC',
        }, {
          label: 'Closed / inactive',
          value: (statusCounts.Inactive ?? 0) + (statusCounts.Closed ?? 0),
          description: 'Review win-back plan',
        }].map((stat) => (
          <Card key={stat.label} className="border-border/60 bg-card/80 shadow-sm">
            <CardHeader className="px-4 pt-4 pb-1 space-y-1">
              <p className="text-xs uppercase tracking-wide text-muted-foreground/80">{stat.label}</p>
              <CardTitle className="text-2xl font-semibold leading-tight">{stat.value ?? 0}</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <p className="text-[11px] text-muted-foreground/80">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card className="border-border/60 bg-card/70">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search accounts by name, email, company, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Account
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Corporate Account</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="account_id">Account ID</Label>
                        <Input
                          id="account_id"
                          value={formData.account_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, account_id: e.target.value }))}
                          placeholder="ACC-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Account name"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="account@company.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                          placeholder="Company name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="wallet_address">Wallet Address</Label>
                        <Input
                          id="wallet_address"
                          value={formData.wallet_address}
                          onChange={(e) => setFormData(prev => ({ ...prev, wallet_address: e.target.value }))}
                          placeholder="0x..."
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateAccount}>
                      Add Account
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {viewMode === 'kanban' ? (
        <Card className="border-border/50 bg-card/70">
          <CardContent className="pt-6">
            <CorporateAccountsKanbanBoard
              accounts={filteredAccounts}
              onUpdateAccount={handleUpdateAccount}
              onDeleteAccount={(id) => setDeleteAccountId(id)}
              toast={toast}
            />
          </CardContent>
        </Card>
      ) : (
        <DataTable
          data={filteredAccounts}
          title="Corporate Accounts"
          columns={[
            {
              key: 'account_id',
              title: 'Account ID',
              render: (value) => <span className="font-mono">{value}</span>
            },
            { key: 'name', title: 'Name' },
            { key: 'email', title: 'Email' },
            {
              key: 'company',
              title: 'Company',
              render: (value) => value || '-'
            },
            {
              key: 'status',
              title: 'Status',
              filterable: true,
              filterOptions: [
                { value: 'Pending', label: 'Pending' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
                { value: 'Closed', label: 'Closed' }
              ],
              render: (value) => (
                <Badge variant={
                  value === 'Active' ? 'default' :
                  value === 'Pending' ? 'secondary' :
                  value === 'Inactive' ? 'outline' :
                  'destructive'
                }>
                  {value}
                </Badge>
              )
            },
            {
              key: 'todos',
              title: 'Todo Progress',
              render: (todos) => {
                const progress = getTodoProgress(todos)
                return (
                  <div className="flex items-center gap-2">
                    <Progress value={progress.percentage} className="w-16" />
                    <span className="text-xs text-muted-foreground">
                      {progress.completed}/{progress.total}
                    </span>
                  </div>
                )
              }
            },
            {
              key: 'created_at',
              title: 'Created',
              render: (value) => new Date(value).toLocaleDateString()
            }
          ]}
          rowActions={[
            {
              label: 'Edit',
              icon: Edit,
              onClick: (account) => setEditingAccount(account)
            },
            {
              label: 'Delete',
              icon: Trash2,
              variant: 'destructive',
              confirmMessage: 'Are you sure you want to delete this corporate account? This action cannot be undone.',
              onClick: (account) => setDeleteAccountId(account.id)
            }
          ]}
          toast={toast}
          searchable={true}
          filterable={true}
          sortable={true}
          exportable={true}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteAccountId} onOpenChange={() => setDeleteAccountId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this corporate account? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}