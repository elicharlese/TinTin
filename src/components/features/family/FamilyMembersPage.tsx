"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ArrowUpDown,
  Filter,
  MoreHorizontal,
  Plus,
  Shield,
  Trash2,
  UserPlus,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/hooks/use-auth"
import type { CreateFamilyMember, FamilyMember, UpdateFamilyMember } from "@/lib/schemas"
import { FamilyMemberDialog } from "@/components/forms/family-member-dialog"

type EnhancedFamilyMember = FamilyMember & {
  email?: string
  role?: "owner" | "admin" | "member" | "viewer"
  status?: "active" | "inactive"
  joinedAt?: string
}

const ROLE_OPTIONS: Array<{ label: string; value: EnhancedFamilyMember["role"] }> = [
  { label: "Owner", value: "owner" },
  { label: "Admin", value: "admin" },
  { label: "Member", value: "member" },
  { label: "Viewer", value: "viewer" },
]

const STATUS_OPTIONS: Array<{ label: string; value: EnhancedFamilyMember["status"] }> = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
]

type SortKey = "name" | "role" | "status" | "joinedAt"

export function FamilyMembersPage() {
  const { isAuthenticated, getWalletAuthHeaders } = useAuth()
  const { toast } = useToast()
  const [members, setMembers] = useState<EnhancedFamilyMember[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<EnhancedFamilyMember["role"] | "all">("all")
  const [statusFilter, setStatusFilter] = useState<EnhancedFamilyMember["status"] | "all">("all")
  const [sortKey, setSortKey] = useState<SortKey>("joinedAt")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [permissionsTarget, setPermissionsTarget] = useState<EnhancedFamilyMember | null>(null)
  const [permissionsForm, setPermissionsForm] = useState({
    role: "member" as EnhancedFamilyMember["role"],
    status: "active" as EnhancedFamilyMember["status"],
  })
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const enrichMember = useCallback((member: FamilyMember, index: number): EnhancedFamilyMember => {
    const fallbackEmail = `${member.name.toLowerCase().replace(/\s+/g, ".") || "member"}@family.tintin.app`
    const derivedRole: EnhancedFamilyMember["role"] =
      member.relationship === "PARENT" || member.relationship === "SPOUSE"
        ? "admin"
        : member.relationship === "GRANDPARENT"
          ? "viewer"
          : "member"

    return {
      ...member,
      email: (member as any)?.email ?? fallbackEmail,
      role: (member as any)?.role ?? derivedRole,
      status: (member as any)?.status ?? "active",
      joinedAt: (member as any)?.joinedAt ?? member.createdAt ?? new Date(Date.now() - index * 86400000).toISOString(),
    }
  }, [])

  const loadMembers = useCallback(async () => {
    if (!isAuthenticated) {
      setMembers([])
      return
    }

    setIsLoading(true)
    try {
      const headers = await getWalletAuthHeaders()
      const qs = new URLSearchParams({ page: "1", limit: "100" })
      const res = await fetch(`/api/family-members?${qs.toString()}`, { headers })
      const json = (await res.json()) as { success?: boolean; data?: FamilyMember[] }
      if (!res.ok || !json.success || !Array.isArray(json.data)) {
        setMembers([])
        return
      }
      setMembers(json.data.map((member, index) => enrichMember(member, index)))
    } catch {
      setMembers([])
    } finally {
      setIsLoading(false)
    }
  }, [enrichMember, getWalletAuthHeaders, isAuthenticated])

  useEffect(() => {
    void loadMembers()
  }, [loadMembers])

  const handleCreateMember = async (payload: CreateFamilyMember | UpdateFamilyMember) => {
    const headers = await getWalletAuthHeaders()
    const res = await fetch("/api/family-members", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(payload),
    })

    const json = (await res.json()) as { success?: boolean; data?: FamilyMember }
    if (!res.ok || !json.success || !json.data) {
      throw new Error("Failed to create member")
    }

    setMembers((prev) => [enrichMember(json.data!, 0), ...prev])
    await loadMembers()
  }

  const toggleSortDirection = () => {
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
  }

  const resetFilters = () => {
    setRoleFilter("all")
    setStatusFilter("all")
    setSearchQuery("")
    setSortKey("joinedAt")
    setSortDirection("desc")
    setSelectedIds([])
  }

  const filteredMembers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const roleWeight: Record<NonNullable<EnhancedFamilyMember["role"]>, number> = {
      owner: 1,
      admin: 2,
      member: 3,
      viewer: 4,
    }

    const statusWeight: Record<NonNullable<EnhancedFamilyMember["status"]>, number> = {
      active: 1,
      inactive: 2,
    }

    const matchesQuery = (member: EnhancedFamilyMember) => {
      if (!query) return true
      return (
        member.name.toLowerCase().includes(query) ||
        (member.email ?? "").toLowerCase().includes(query)
      )
    }

    const matchesRole = (member: EnhancedFamilyMember) => roleFilter === "all" || member.role === roleFilter
    const matchesStatus = (member: EnhancedFamilyMember) => statusFilter === "all" || member.status === statusFilter

    const sorted = members
      .filter((member) => matchesQuery(member) && matchesRole(member) && matchesStatus(member))
      .sort((a, b) => {
        const dir = sortDirection === "asc" ? 1 : -1
        switch (sortKey) {
          case "name":
            return dir * a.name.localeCompare(b.name)
          case "role":
            return dir * ((roleWeight[a.role ?? "member"] ?? 99) - (roleWeight[b.role ?? "member"] ?? 99))
          case "status":
            return dir * ((statusWeight[a.status ?? "active"] ?? 99) - (statusWeight[b.status ?? "active"] ?? 99))
          case "joinedAt":
          default: {
            const aDate = a.joinedAt ? new Date(a.joinedAt).getTime() : 0
            const bDate = b.joinedAt ? new Date(b.joinedAt).getTime() : 0
            return dir * (aDate - bDate)
          }
        }
      })

    return sorted
  }, [members, roleFilter, searchQuery, sortDirection, sortKey, statusFilter])

  const selectedCount = selectedIds.length
  const allSelected = filteredMembers.length > 0 && filteredMembers.every((member) => selectedIds.includes(member.id ?? ""))

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? filteredMembers.map((member) => member.id ?? "").filter(Boolean) : [])
  }

  const toggleSelect = (id?: string) => {
    if (!id) return
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]))
  }

  const handleBulkAction = (action: "remind" | "deactivate" | "remove") => {
    if (!selectedCount) {
      toast({ title: "Select members", description: "Choose at least one member to run bulk actions." })
      return
    }

    if (action === "remove") {
      setMembers((prev) => prev.filter((member) => !selectedIds.includes(member.id ?? "")))
      toast({ title: "Members removed", description: `${selectedCount} member${selectedCount > 1 ? "s" : ""} removed` })
    }

    if (action === "deactivate") {
      setMembers((prev) =>
        prev.map((member) =>
          selectedIds.includes(member.id ?? "") ? { ...member, status: "inactive" } : member,
        ),
      )
      toast({
        title: "Members updated",
        description: `${selectedCount} member${selectedCount > 1 ? "s" : ""} set to inactive`,
      })
    }

    if (action === "remind") {
      toast({
        title: "Reminder sent",
        description: `Sent reminder to ${selectedCount} member${selectedCount > 1 ? "s" : ""}.`,
      })
    }

    if (action !== "remind") {
      setSelectedIds([])
    }
  }

  const handleOpenPermissions = (member: EnhancedFamilyMember) => {
    setPermissionsTarget(member)
    setPermissionsForm({
      role: member.role ?? "member",
      status: member.status ?? "active",
    })
  }

  const handleSavePermissions = () => {
    if (!permissionsTarget) return
    setMembers((prev) =>
      prev.map((member) =>
        member.id === permissionsTarget.id ? { ...member, ...permissionsForm } : member,
      ),
    )
    toast({ title: "Permissions updated", description: `${permissionsTarget.name} permissions saved.` })
    setPermissionsTarget(null)
  }

  const handleRemoveMember = (memberId?: string) => {
    if (!memberId) return
    setMembers((prev) => prev.filter((member) => member.id !== memberId))
    setSelectedIds((prev) => prev.filter((id) => id !== memberId))
    toast({ title: "Member removed", description: "The selected member has been removed." })
  }

  const openDialog = () => {
    setDialogOpen(true)
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Family</h1>
          <p className="text-muted-foreground">Members</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="sm:w-auto" onClick={() => toast({ title: "Invite link sent" })}>
            <UserPlus className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
          <Button onClick={openDialog} className="sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Member
          </Button>
        </div>
      </div>

      <Card className="border-border/50 bg-card/70">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email"
                className="flex-1"
              />
              <Filter className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex w-full flex-row flex-wrap items-center gap-2 sm:justify-end lg:ml-auto lg:w-auto">
              <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as typeof roleFilter)}>
                <SelectTrigger className="min-w-[140px] sm:w-auto">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value ?? "member"}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}>
                <SelectTrigger className="min-w-[140px] sm:w-auto">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value ?? "active"}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortKey} onValueChange={(value) => setSortKey(value as SortKey)}>
                <SelectTrigger className="min-w-[140px] sm:w-auto">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="joinedAt">Join date</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="role">Role</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSortDirection}
                aria-label="Toggle sort direction"
                className="min-w-[110px] justify-center sm:w-auto"
              >
                <ArrowUpDown className={`h-4 w-4 ${sortDirection === "desc" ? "text-primary" : ""}`} />
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={!selectedCount}>
                  Bulk actions {selectedCount ? `(${selectedCount})` : ""}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => handleBulkAction("remind")}>Send reminder</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkAction("deactivate")}>Mark inactive</DropdownMenuItem>
                <DropdownMenuItem className="text-red-500" onClick={() => handleBulkAction("remove")}>
                  Remove selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
            <div className="ml-auto text-sm text-muted-foreground">
              {filteredMembers.length} member{filteredMembers.length === 1 ? "" : "s"} showing
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="rounded-2xl border border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">Loading…</div>
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
          No family members yet.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card/80 px-4 py-2 text-sm text-muted-foreground">
            <Checkbox checked={allSelected} onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))} />
            <span>Select all</span>
          </div>
          {filteredMembers.map((member) => (
            <Card key={member.id} className="border-border/60 bg-card/80">
              <CardContent className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3 sm:w-12">
                  <Checkbox
                    checked={selectedIds.includes(member.id ?? "")}
                    onCheckedChange={() => toggleSelect(member.id)}
                    aria-label={`Select ${member.name}`}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-base leading-tight">{member.name}</p>
                    <Badge variant="secondary" className="capitalize">
                      {member.role ?? "member"}
                    </Badge>
                    <Badge variant={member.status === "inactive" ? "outline" : "default"} className="capitalize">
                      {member.status ?? "active"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {member.email ?? "No email"} · Joined {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{member.relationship}</span>
                    {member.tags?.length ? (
                      <span>
                        Tags: {member.tags.slice(0, 3).join(", ")}
                        {member.tags.length > 3 ? ` +${member.tags.length - 3}` : ""}
                      </span>
                    ) : (
                      <span>No tags</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:w-[220px]">
                  <Button variant="outline" size="sm" onClick={() => handleOpenPermissions(member)}>
                    <Shield className="mr-2 h-4 w-4" />
                    Edit permissions
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Member actions">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleOpenPermissions(member)}>Edit permissions</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast({ title: "Invite re-sent" })}>Resend invite</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-500" onClick={() => handleRemoveMember(member.id)}>
                        Remove member
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FamilyMemberDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={handleCreateMember} />

      <Dialog open={Boolean(permissionsTarget)} onOpenChange={(open) => !open && setPermissionsTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Permissions — {permissionsTarget?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Role</p>
              <Select
                value={permissionsForm.role}
                onValueChange={(value) => setPermissionsForm((prev) => ({ ...prev, role: value as typeof prev.role }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value ?? "member"}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Status</p>
              <Select
                value={permissionsForm.status}
                onValueChange={(value) => setPermissionsForm((prev) => ({ ...prev, status: value as typeof prev.status }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value ?? "active"}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPermissionsTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleSavePermissions}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
