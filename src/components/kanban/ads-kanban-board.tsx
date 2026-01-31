"use client"

import { DollarSign, Edit, Trash2 } from "lucide-react"
import { Ad } from "@/components/pages/ads-page"
import { KanbanBoard, KanbanColumn } from "@/components/ui/kanban-board"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AdsKanbanBoardProps {
  ads: Ad[]
  onUpdateAd: (id: string, updates: Partial<Ad>) => void
  onDeleteAd: (id: string) => void
  onEditAd?: (ad: Ad) => void
}

type KanbanAd = Omit<Ad, "description"> & { description: string }

export function AdsKanbanBoard({ ads, onUpdateAd, onDeleteAd, onEditAd }: AdsKanbanBoardProps) {
  const columns: KanbanColumn<KanbanAd>[] = [
    { id: "Draft", title: "Draft", color: "bg-transparent" },
    { id: "Pending Approval", title: "Pending Approval", color: "bg-transparent" },
    { id: "Active", title: "Active", color: "bg-transparent" },
    { id: "Paused", title: "Paused", color: "bg-transparent" },
    { id: "Completed", title: "Completed", color: "bg-transparent" },
  ].map((column) => ({
    ...column,
    items: ads
      .filter((ad) => ad.status === column.id)
      .map((ad) => ({
        ...ad,
        // Remove priority accent to match app layout
        priority: undefined,
        description: ad.description ?? '',
      })),
  }))

  const handleMove = (itemId: string, _from: string, to: string) => {
    onUpdateAd(itemId, { status: to as Ad["status"] })
  }

  return (
    <KanbanBoard<KanbanAd>
      columns={columns}
      onItemMove={handleMove}
      renderItem={(ad) => (
        <Card className="rounded-2xl border border-border/40 bg-background/90">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <CardTitle className="text-sm font-semibold leading-tight">{ad.title}</CardTitle>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); onEditAd?.(ad) }}>
                  <Edit className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => { e.stopPropagation(); onDeleteAd(ad.id) }}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{ad.description || "No description"}</p>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Status</span>
              <Badge variant="secondary" className="capitalize">{ad.status}</Badge>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Budget</span>
              <div className="flex items-center gap-1 text-foreground">
                <DollarSign className="h-3 w-3" />
                <span>{ad.budget}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    />
  )
}