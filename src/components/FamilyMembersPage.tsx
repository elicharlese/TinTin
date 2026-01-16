"use client"

import { useCallback, useEffect, useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import type { CreateFamilyMember, FamilyMember } from "@/lib/schemas"
import { FamilyMemberDialog } from "@/components/family-member-dialog"

export function FamilyMembersPage() {
  const { isAuthenticated, getWalletAuthHeaders } = useAuth()
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const loadMembers = useCallback(async () => {
    if (!isAuthenticated) {
      setMembers([])
      return
    }

    setIsLoading(true)
    try {
      const headers = await getWalletAuthHeaders()
      const qs = new URLSearchParams({ page: "1", limit: "50" })
      if (search.trim()) qs.set("search", search.trim())

      const res = await fetch(`/api/family-members?${qs.toString()}`, { headers })
      const json = (await res.json()) as { success?: boolean; data?: FamilyMember[] }
      if (!res.ok || !json.success || !Array.isArray(json.data)) {
        setMembers([])
        return
      }
      setMembers(json.data)
    } catch {
      setMembers([])
    } finally {
      setIsLoading(false)
    }
  }, [getWalletAuthHeaders, isAuthenticated, search])

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadMembers()
    }, 150)

    return () => window.clearTimeout(id)
  }, [loadMembers])

  const handleCreateMember = async (payload: CreateFamilyMember) => {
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

    setMembers((prev) => [json.data, ...prev])
    await loadMembers()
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
        <Button onClick={openDialog} className="sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add Member
        </Button>
      </div>

      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members..." className="max-w-md" />

      {isLoading ? (
        <div className="rounded-2xl border border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">Loading…</div>
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-6 text-sm text-muted-foreground">
          No family members yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card key={m.id} className="border-border/60 bg-card/80">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{m.name}</CardTitle>
                <CardDescription>{m.relationship}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Tags: {m.tags?.length ? m.tags.join(", ") : "None"}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FamilyMemberDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={handleCreateMember} />
    </div>
  )
}
