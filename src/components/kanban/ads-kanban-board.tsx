"use client"

import { useState } from "react"
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Ad } from "@/components/ads-page"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, DollarSign } from "lucide-react"

interface AdsKanbanBoardProps {
  ads: Ad[]
  onUpdateAd: (id: string, updates: Partial<Ad>) => void
  onDeleteAd: (id: string) => void
}

const columns = [
  { id: 'Draft', title: 'Draft', color: 'bg-gray-100' },
  { id: 'Pending Approval', title: 'Pending Approval', color: 'bg-yellow-100' },
  { id: 'Active', title: 'Active', color: 'bg-green-100' },
  { id: 'Paused', title: 'Paused', color: 'bg-orange-100' },
  { id: 'Completed', title: 'Completed', color: 'bg-blue-100' },
]

function DroppableColumn({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id })

  return (
    <div ref={setNodeRef} data-column-id={id}>
      {children}
    </div>
  )
}

function SortableAdCard({ ad, onEdit, onDelete }: { ad: Ad; onEdit: (ad: Ad) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ad.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow ${isDragging ? "opacity-50 rotate-2" : "opacity-100"}`}
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-sm truncate">{ad.title}</h4>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onEdit(ad) }}>
            <Edit className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(ad.id) }}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{ad.description || 'No description'}</p>

      <div className="space-y-2">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <span className="font-medium">{ad.campaign_name}</span>
        </div>

        <div className="flex items-center gap-1 text-xs">
          <DollarSign className="h-3 w-3" />
          <span className="font-medium">{ad.currency} {ad.budget.toLocaleString()}</span>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">
            {ad.ad_id}
          </Badge>
          <span className="text-xs text-gray-500">
            {new Date(ad.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  )
}

export function AdsKanbanBoard({ ads, onUpdateAd, onDeleteAd }: AdsKanbanBoardProps) {
  const [activeAd, setActiveAd] = useState<Ad | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const groupedAds = columns.map(column => ({
    ...column,
    ads: ads.filter(ad => ad.status === column.id)
  }))

  const handleDragStart = (event: any) => {
    const { active } = event
    const ad = ads.find(a => a.id === active.id)
    setActiveAd(ad || null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    setActiveAd(null)

    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeId === overId) return

    const activeAd = ads.find(ad => ad.id === activeId)
    if (!activeAd) return

    const isOverColumn = columns.some(col => col.id === overId)
    if (isOverColumn) {
      const newStatus = overId as Ad['status']
      if (activeAd.status !== newStatus) {
        onUpdateAd(activeId, { status: newStatus })
      }
      return
    }

    const overAd = ads.find(ad => ad.id === overId)
    if (overAd && activeAd.status !== overAd.status) {
      onUpdateAd(activeId, { status: overAd.status })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={closestCorners}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {groupedAds.map((column) => (
          <div key={column.id} className="space-y-4">
            <Card className={`${column.color} border-2`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  {column.title}
                  <Badge variant="secondary" className="text-xs">
                    {column.ads.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <DroppableColumn id={column.id}>
                  <div className="min-h-[400px] space-y-3">
                    <SortableContext
                      items={column.ads.map(ad => ad.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {column.ads.map((ad) => (
                        <SortableAdCard
                          key={ad.id}
                          ad={ad}
                          onEdit={() => {}} // Will be handled by parent
                          onDelete={onDeleteAd}
                        />
                      ))}
                    </SortableContext>
                  </div>
                </DroppableColumn>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      <DragOverlay>
        {activeAd ? (
          <div className="rotate-3 opacity-90">
            <SortableAdCard
              ad={activeAd}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}