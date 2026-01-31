"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { isSupabaseConfigured, supabase, type TypedSupabaseClient } from "@/lib/supabase"
import type { Database } from "@/lib/supabase"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Plus, Search, Download, Upload, Grid3X3, List, Edit, Trash2 } from "lucide-react"
import { AdsKanbanBoard } from "@/components/kanban/ads-kanban-board"
import { useToast } from "@/hooks/use-toast"

export type Ad = Database["public"]["Tables"]["ads"]["Row"]
type AdInsert = Database["public"]["Tables"]["ads"]["Insert"]
type AdUpdate = Database["public"]["Tables"]["ads"]["Update"]

export function AdsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [ads, setAds] = useState<Ad[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingAd, setEditingAd] = useState<Ad | null>(null)
  const [deleteAdId, setDeleteAdId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    ad_id: '',
    title: '',
    description: '',
    campaign_name: '',
    budget: '',
    currency: 'USD',
    status: 'Draft' as Ad['status'],
    targeting_categories: [] as string[]
  })

  const supabaseClient = useMemo<TypedSupabaseClient | null>(
    () => (isSupabaseConfigured ? supabase() : null),
    []
  )

  const generateMockAds = useCallback((): Ad[] => {
    return [
      {
        id: "mock-ad-1",
        ad_id: "AD-001",
        title: "Pilot campaign",
        description: "Awareness push for TinTin",
        campaign_name: "Launch",
        budget: 2500,
        currency: "USD",
        status: "Active",
        targeting_categories: ["Finance", "Crypto"],
        owner_id: "mock-user",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "mock-ad-2",
        ad_id: "AD-002",
        title: "Remarketing drip",
        description: "Nurture campaign",
        campaign_name: "Retention",
        budget: 1200,
        currency: "USD",
        status: "Draft",
        targeting_categories: ["Fintech"],
        owner_id: "mock-user",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]
  }, [])

  const fetchAds = useCallback(async () => {
    try {
      setLoading(true)
      if (!supabaseClient || !isSupabaseConfigured) {
        setAds(generateMockAds())
        return
      }

      let query = supabaseClient
        .from('ads')
        .select('*')
        .order('created_at', { ascending: false })

      // Apply role-based filtering
      if (user?.plan !== 'Admin' && user?.id) {
        query = query.eq('owner_id', user.id)
      }

      const { data, error } = await query

      if (error) throw error
      const adsData = (data ?? []) as Ad[]
      setAds(adsData)
    } catch (error) {
      console.error('Error fetching ads:', error)
      toast({
        title: "Error",
        description: "Failed to load ads",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [generateMockAds, supabaseClient, toast, user])

  useEffect(() => {
    if (user && supabaseClient && isSupabaseConfigured) {
      fetchAds()

      // Set up real-time subscription
      const subscription = supabaseClient
        .channel('ads_changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'ads',
          filter: user?.plan === 'Admin' ? undefined : `owner_id=eq.${user?.id}`
        }, (payload) => {
          console.log('Ads change detected:', payload)
          fetchAds() // Refetch ads on any change
        })
        .subscribe()

      return () => {
        subscription.unsubscribe()
      }
    } else if (!supabaseClient || !isSupabaseConfigured) {
      // No Supabase configuration; populate mock data once
      setAds(generateMockAds())
      setLoading(false)
    }
  }, [fetchAds, generateMockAds, supabaseClient, user])

  const filteredAds = ads.filter(ad => {
    const matchesSearch = ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ad.campaign_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ad.ad_id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || ad.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreateAd = async () => {
    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }
    const client = supabaseClient as any
    try {
      const payload: AdInsert = {
        ...formData,
        budget: parseFloat(formData.budget),
        owner_id: user?.id || "",
      }

      const { data, error } = await client
        .from('ads')
        .insert([payload] as AdInsert[])
        .select()
        .single()

      if (error) throw error

      const created = data as Ad
      setAds(prev => [created, ...prev])
      setIsCreateDialogOpen(false)
      resetForm()
      toast({
        title: "Success",
        description: "Ad created successfully"
      })
    } catch (error) {
      console.error('Error creating ad:', error)
      toast({
        title: "Error",
        description: "Failed to create ad",
        variant: "destructive"
      })
    }
  }

  const handleUpdateAd = async (id: string, updates: Partial<Ad>) => {
    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }
    const client = supabaseClient as any
    try {
      const payload: AdUpdate = {
        ...updates,
        updated_at: new Date().toISOString(),
      }

      const { data, error } = await client
        .from('ads')
        .update(payload as AdUpdate)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setAds(prev => prev.map(ad => ad.id === id ? data : ad))
      if (editingAd?.id === id) {
        setEditingAd(null)
      }
      toast({
        title: "Success",
        description: "Ad updated successfully"
      })
    } catch (error) {
      console.error('Error updating ad:', error)
      toast({
        title: "Error",
        description: "Failed to update ad",
        variant: "destructive"
      })
    }
  }

  const handleDeleteAd = async () => {
    if (!deleteAdId) return

    if (!supabaseClient || !isSupabaseConfigured) {
      toast({ title: "Unavailable", description: "Supabase is not configured", variant: "destructive" })
      return
    }
    try {
      const { error } = await supabaseClient
        .from('ads')
        .delete()
        .eq('id', deleteAdId)

      if (error) throw error

      setAds(prev => prev.filter(ad => ad.id !== deleteAdId))
      setDeleteAdId(null)
      toast({
        title: "Success",
        description: "Ad deleted successfully"
      })
    } catch (error) {
      console.error('Error deleting ad:', error)
      toast({
        title: "Error",
        description: "Failed to delete ad",
        variant: "destructive"
      })
    }
  }

  const resetForm = () => {
    setFormData({
      ad_id: '',
      title: '',
      description: '',
      campaign_name: '',
      budget: '',
      currency: 'USD',
      status: 'Draft',
      targeting_categories: []
    })
  }

  useEffect(() => {
    if (editingAd) {
      setFormData({
        ad_id: editingAd.ad_id ?? '',
        title: editingAd.title ?? '',
        description: editingAd.description ?? '',
        campaign_name: editingAd.campaign_name ?? '',
        budget: editingAd.budget?.toString() ?? '',
        currency: editingAd.currency ?? 'USD',
        status: editingAd.status ?? 'Draft',
        targeting_categories: editingAd.targeting_categories ?? []
      })
      setIsEditDialogOpen(true)
    } else {
      resetForm()
      setIsEditDialogOpen(false)
    }
  }, [editingAd])

  const exportToCSV = () => {
    const headers = ['Ad ID', 'Title', 'Campaign', 'Budget', 'Currency', 'Status', 'Created Date']
    const csvContent = [
      headers.join(','),
      ...filteredAds.map(ad => [
        ad.ad_id,
        `"${ad.title}"`,
        `"${ad.campaign_name}"`,
        ad.budget,
        ad.currency,
        ad.status,
        new Date(ad.created_at).toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ads-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6 pl-[10px] pr-[10px]">
      <div className="flex justify-between items-center">
        <div className="pl-[10px]">
          <h1 className="text-3xl font-bold">Ads Management</h1>
          <p className="text-muted-foreground">Manage your advertising campaigns</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('kanban')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Kanban
          </Button>
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <List className="h-4 w-4 mr-2" />
            Table
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ads by title, campaign, or ID..."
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
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Pending Approval">Pending Approval</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Paused">Paused</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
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
                    Create Ad
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Ad</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="ad_id">Ad ID</Label>
                        <Input
                          id="ad_id"
                          value={formData.ad_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, ad_id: e.target.value }))}
                          placeholder="AD-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Ad title"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Ad description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="campaign_name">Campaign Name</Label>
                        <Input
                          id="campaign_name"
                          value={formData.campaign_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, campaign_name: e.target.value }))}
                          placeholder="Campaign name"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="budget">Budget</Label>
                          <Input
                            id="budget"
                            type="number"
                            value={formData.budget}
                            onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                            placeholder="1000"
                          />
                        </div>
                        <div>
                          <Label htmlFor="currency">Currency</Label>
                          <Select value={formData.currency} onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="USD">USD</SelectItem>
                              <SelectItem value="EUR">EUR</SelectItem>
                              <SelectItem value="GBP">GBP</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateAd}>
                      Create Ad
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog open={isEditDialogOpen} onOpenChange={(open) => { setIsEditDialogOpen(open); if (!open) setEditingAd(null) }}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Edit Ad</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit_ad_id">Ad ID</Label>
                        <Input
                          id="edit_ad_id"
                          value={formData.ad_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, ad_id: e.target.value }))}
                          placeholder="AD-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit_title">Title</Label>
                        <Input
                          id="edit_title"
                          value={formData.title}
                          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Ad title"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="edit_description">Description</Label>
                      <Textarea
                        id="edit_description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Ad description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit_campaign_name">Campaign Name</Label>
                        <Input
                          id="edit_campaign_name"
                          value={formData.campaign_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, campaign_name: e.target.value }))}
                          placeholder="Campaign name"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="edit_budget">Budget</Label>
                          <Input
                            id="edit_budget"
                            type="number"
                            value={formData.budget}
                            onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                            placeholder="1000"
                          />
                        </div>
                        <div>
                          <Label htmlFor="edit_currency">Currency</Label>
                          <Select value={formData.currency} onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}>
                            <SelectTrigger id="edit_currency">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="USD">USD</SelectItem>
                              <SelectItem value="EUR">EUR</SelectItem>
                              <SelectItem value="GBP">GBP</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="edit_status">Status</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as Ad['status'] }))}>
                        <SelectTrigger id="edit_status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Draft">Draft</SelectItem>
                          <SelectItem value="Pending Approval">Pending Approval</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Paused">Paused</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setEditingAd(null)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        if (editingAd) {
                          handleUpdateAd(editingAd.id, {
                            ...formData,
                            budget: parseFloat(formData.budget || '0')
                          })
                        }
                      }}
                    >
                      Save Changes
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
        <AdsKanbanBoard
          ads={filteredAds}
          onUpdateAd={handleUpdateAd}
          onDeleteAd={(id) => setDeleteAdId(id)}
          onEditAd={(ad) => setEditingAd(ad)}
        />
      ) : (
        <Card className="border border-border/40 bg-background/90">
          <CardHeader className="px-6 py-4">
            <CardTitle>Ads Table</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Ad ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAds.map((ad) => (
                  <TableRow key={ad.id}>
                    <TableCell className="font-mono">{ad.ad_id}</TableCell>
                    <TableCell>{ad.title}</TableCell>
                    <TableCell>{ad.campaign_name}</TableCell>
                    <TableCell>{ad.currency} {ad.budget.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={
                        ad.status === 'Active' ? 'default' :
                        ad.status === 'Completed' ? 'secondary' :
                        ad.status === 'Paused' ? 'outline' :
                        'destructive'
                      }>
                        {ad.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(ad.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingAd(ad)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteAdId(ad.id)}>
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
      <AlertDialog open={!!deleteAdId} onOpenChange={() => setDeleteAdId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Ad</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this ad? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAd} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}