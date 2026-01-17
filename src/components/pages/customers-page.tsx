"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Plus, Search, Download, Upload, Grid3X3, List, Edit, Trash2, Mail, Phone } from "lucide-react"
import { CustomersKanbanBoard } from "@/components/kanban/customers-kanban-board"
import { useToast } from "@/hooks/use-toast"

export interface Customer {
  id: string
  customer_id: string
  name: string
  email: string
  phone?: string
  status: 'Prospect' | 'Active' | 'Inactive' | 'Churned'
  signup_date: string
  last_activity?: string
  wallet_address?: string
  associated_family_id?: string
  user_id: string
  created_at: string
  updated_at: string
}

export function CustomersPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deleteCustomerId, setDeleteCustomerId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    customer_id: '',
    name: '',
    email: '',
    phone: '',
    status: 'Prospect' as Customer['status'],
    signup_date: '',
    wallet_address: '',
    associated_family_id: ''
  })

  const supabaseClient = useMemo(() => (isSupabaseConfigured ? supabase() : null), [])

  const generateMockCustomers = useCallback((): Customer[] => {
    return [
      {
        id: "mock-1",
        customer_id: "CUST-001",
        name: "Ava Martinez",
        email: "ava@pilotwave.co",
        phone: "+1 (415) 555-1034",
        status: "Prospect",
        signup_date: new Date().toISOString(),
        last_activity: new Date().toISOString(),
        wallet_address: "0x9fB3...E21b",
        associated_family_id: "FAM-001",
        user_id: "mock-user",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "mock-2",
        customer_id: "CUST-002",
        name: "Noah Sinclair",
        email: "noah@digitalnest.ai",
        status: "Active",
        signup_date: new Date().toISOString(),
        last_activity: new Date().toISOString(),
        user_id: "mock-user",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]
  }, [])

  const fetchCustomers = useCallback(async () => {
    if (!user) return

    if (!isSupabaseConfigured || !supabaseClient) {
      setCustomers(generateMockCustomers())
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      let query = supabaseClient
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })

      // Apply role-based filtering
      if (user?.plan !== 'Admin' && user?.id) {
        query = query.eq('user_id', user.id)
      }

      const { data, error } = await query

      if (error) throw error
      const customersData = (data ?? []) as unknown as Customer[]
      setCustomers(customersData)
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast({
        title: "Error",
        description: "Failed to load customers",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [generateMockCustomers, supabaseClient, toast, user])

  useEffect(() => {
    if (user && supabaseClient && isSupabaseConfigured) {
      fetchCustomers()

      // Set up real-time subscription
      const subscription = supabaseClient
        .channel('customers_changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'customers',
          filter: user?.plan === 'Admin' ? undefined : `user_id=eq.${user?.id}`
        }, (payload) => {
          console.log('Customers change detected:', payload)
          fetchCustomers() // Refetch customers on any change
        })
        .subscribe()

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [user, supabaseClient, fetchCustomers])

  const statusCounts = useMemo(() => {
    return customers.reduce(
      (acc, customer) => {
        acc.total += 1
        acc[customer.status] = (acc[customer.status] ?? 0) + 1
        return acc
      },
      { total: 0, Prospect: 0, Active: 0, Inactive: 0, Churned: 0 } as Record<string, number>,
    )
  }, [customers])

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.customer_id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreateCustomer = async () => {
    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }
    try {
      const { data, error } = await supabaseClient
        .from('customers')
        .insert({
          ...formData,
          signup_date: formData.signup_date || new Date().toISOString().split('T')[0],
          user_id: user?.id
        })
        .select()
        .single()

      if (error) throw error

      const created = data as unknown as Customer
      setCustomers(prev => [created, ...prev])
      setIsCreateDialogOpen(false)
      resetForm()
      toast({
        title: "Success",
        description: "Customer created successfully"
      })
    } catch (error) {
      console.error('Error creating customer:', error)
      toast({
        title: "Error",
        description: "Failed to create customer",
        variant: "destructive"
      })
    }
  }

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }
    try {
      const { data, error } = await supabaseClient
        .from('customers')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const updated = data as unknown as Customer
      setCustomers(prev => prev.map(customer => customer.id === id ? updated : customer))
      toast({
        title: "Success",
        description: "Customer updated successfully"
      })
    } catch (error) {
      console.error('Error updating customer:', error)
      toast({
        title: "Error",
        description: "Failed to update customer",
        variant: "destructive"
      })
    }
  }

  const handleDeleteCustomer = async () => {
    if (!deleteCustomerId) return
    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }

    try {
      const { error } = await supabaseClient
        .from('customers')
        .delete()
        .eq('id', deleteCustomerId)

      if (error) throw error

      setCustomers(prev => prev.filter(customer => customer.id !== deleteCustomerId))
      setDeleteCustomerId(null)
      toast({
        title: "Success",
        description: "Customer deleted successfully"
      })
    } catch (error) {
      console.error('Error deleting customer:', error)
      toast({
        title: "Error",
        description: "Failed to delete customer",
        variant: "destructive"
      })
    }
  }

  const resetForm = () => {
    setFormData({
      customer_id: '',
      name: '',
      email: '',
      phone: '',
      status: 'Prospect',
      signup_date: '',
      wallet_address: '',
      associated_family_id: ''
    })
  }

  const exportToCSV = () => {
    const headers = ['Customer ID', 'Name', 'Email', 'Phone', 'Status', 'Signup Date', 'Wallet Address']
    const csvContent = [
      headers.join(','),
      ...filteredCustomers.map(customer => [
        customer.customer_id,
        `"${customer.name}"`,
        customer.email,
        customer.phone || '',
        customer.status,
        customer.signup_date,
        customer.wallet_address || ''
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'customers-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-border/50 bg-card/60 p-6 shadow-lg md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary/80">CRM cockpit</p>
          <h1 className="text-3xl font-bold leading-tight">Customer Management</h1>
          <p className="text-muted-foreground">Search, tag, and triage relationships from a single dashboard.</p>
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[{
          label: 'Total customers',
          value: statusCounts.total,
          description: 'Across every pipeline',
        }, {
          label: 'Active accounts',
          value: statusCounts.Active,
          description: 'Paying or engaged',
        }, {
          label: 'Prospects in flight',
          value: statusCounts.Prospect,
          description: 'Need nurturing',
        }, {
          label: 'Churn risk',
          value: statusCounts.Churned,
          description: 'Follow up today',
        }].map((stat) => (
          <Card key={stat.label} className="border-border/60 bg-card/70">
            <CardHeader className="pb-2">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <CardTitle className="text-3xl font-semibold">{stat.value ?? 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search customers by name, email, or ID..."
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
                <SelectItem value="Prospect">Prospect</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Churned">Churned</SelectItem>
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
                    Add Customer
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Customer</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="customer_id">Customer ID</Label>
                        <Input
                          id="customer_id"
                          value={formData.customer_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, customer_id: e.target.value }))}
                          placeholder="CUST-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Customer name"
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
                          placeholder="customer@example.com"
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
                        <Label htmlFor="signup_date">Signup Date</Label>
                        <Input
                          id="signup_date"
                          type="date"
                          value={formData.signup_date}
                          onChange={(e) => setFormData(prev => ({ ...prev, signup_date: e.target.value }))}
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
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateCustomer}>
                      Add Customer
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
            <CustomersKanbanBoard
              customers={filteredCustomers}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={(id) => setDeleteCustomerId(id)}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Customers Table</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Signup Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-mono">{customer.customer_id}</TableCell>
                    <TableCell>{customer.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        {customer.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3" />
                          {customer.phone}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        customer.status === 'Active' ? 'default' :
                        customer.status === 'Prospect' ? 'secondary' :
                        customer.status === 'Inactive' ? 'outline' :
                        'destructive'
                      }>
                        {customer.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(customer.signup_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingCustomer(customer)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteCustomerId(customer.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteCustomerId} onOpenChange={() => setDeleteCustomerId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCustomer} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}