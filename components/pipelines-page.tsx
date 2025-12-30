"use client"

import { useState } from "react"
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Icon } from "@/components/Icon"
import { cn } from "@/lib/utils"

// Pipeline stages based on the reference images
const DEFAULT_STAGES = [
  { id: "research", name: "Research", color: "bg-slate-500" },
  { id: "contacted", name: "Contacted", color: "bg-orange-500" },
  { id: "meeting", name: "Meeting", color: "bg-yellow-500" },
  { id: "light-diligence", name: "Light Diligence", color: "bg-blue-500" },
  { id: "partner-meeting", name: "Partner Meeting", color: "bg-purple-500" },
  { id: "term-sheet", name: "Term Sheet", color: "bg-pink-500" },
  { id: "closed", name: "Closed", color: "bg-green-500" },
  { id: "keep-in-touch", name: "Keep in touch", color: "bg-teal-500" },
  { id: "passed", name: "Passed", color: "bg-red-500" },
]

interface Company {
  id: string
  name: string
  targetAmount: number
  contactName: string
  email: string
  notes: string
  stageId: string
  createdAt: string
}

interface Stage {
  id: string
  name: string
  color: string
}

const MOCK_COMPANIES: Company[] = []

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Sortable company card component
function SortableCompanyCard({
  company,
  onEdit,
  isDragging,
}: {
  company: Company
  onEdit: (company: Company) => void
  isDragging?: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: company.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "bg-white dark:bg-emerald-900/40 rounded-lg border border-slate-200 dark:border-emerald-700/70 p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow",
        isDragging && "opacity-50"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{company.name}</h4>
          <div className="space-y-6 p-6 pb-[10px] text-foreground dark:text-white">
            <p className="text-xs text-muted-foreground mt-1">{company.contactName}</p>
            <p className="text-xs font-medium text-primary mt-2">
              {formatCurrency(company.targetAmount)}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(company)
          }}
        >
          <Icon name="Edit" size={14} />
        </Button>
      </div>
      {company.notes && (
        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{company.notes}</p>
      )}
    </div>
  )
}

// Droppable column component
function StageColumn({
  stage,
  companies,
  onEditCompany,
  totalAmount,
}: {
  stage: Stage
  companies: Company[]
  onEditCompany: (company: Company) => void
  totalAmount: number
}) {
  return (
    <div className="flex flex-col flex-1 min-w-[18rem] max-w-sm gap-3">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={cn("w-2 h-2 rounded-full", stage.color, "dark:bg-emerald-400")} />
        <h3 className="font-medium text-sm">{stage.name}</h3>
        <span className="text-xs text-muted-foreground ml-auto">
          {formatCurrency(totalAmount)} ({companies.length})
        </span>
      </div>
      <div className="bg-slate-50 dark:bg-emerald-950/30 border border-slate-200/80 dark:border-emerald-800/60 rounded-lg p-2 min-h-[200px] shadow-inner">
        <SortableContext items={companies.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {companies.map((company) => (
              <SortableCompanyCard key={company.id} company={company} onEdit={onEditCompany} />
            ))}
          </div>
        </SortableContext>
        {companies.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-muted-foreground">
            Drop companies here
          </div>
        )}
      </div>
    </div>
  )
}

// Overlay card for dragging
function DragOverlayCard({ company }: { company: Company }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-primary p-3 shadow-lg w-72">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{company.name}</h4>
          <p className="text-xs text-muted-foreground mt-1">{company.contactName}</p>
          <p className="text-xs font-medium text-primary mt-2">
            {formatCurrency(company.targetAmount)}
          </p>
        </div>
      </div>
    </div>
  )
}

export function PipelinesPage() {
  const [stages] = useState<Stage[]>(DEFAULT_STAGES)
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES)
  const [activeCompany, setActiveCompany] = useState<Company | null>(null)
  const [isDialogOpen, setDialogOpen] = useState(false)
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [formData, setFormData] = useState<Omit<Company, "id" | "createdAt">>({
    name: "",
    targetAmount: 0,
    contactName: "",
    email: "",
    notes: "",
    stageId: "research",
  })

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const company = companies.find((c) => c.id === event.active.id)
    if (company) {
      setActiveCompany(company)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeCompany = companies.find((c) => c.id === activeId)
    if (!activeCompany) return

    // Check if dropping over a stage column
    const overStage = stages.find((s) => s.id === overId)
    if (overStage) {
      setCompanies((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, stageId: overStage.id } : c))
      )
      return
    }

    // Check if dropping over another company
    const overCompany = companies.find((c) => c.id === overId)
    if (overCompany && activeCompany.stageId !== overCompany.stageId) {
      setCompanies((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, stageId: overCompany.stageId } : c))
      )
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveCompany(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeCompany = companies.find((c) => c.id === activeId)
    const overCompany = companies.find((c) => c.id === overId)

    if (activeCompany && overCompany && activeCompany.stageId === overCompany.stageId) {
      // Reorder within the same column
      const stageCompanies = companies.filter((c) => c.stageId === activeCompany.stageId)
      const oldIndex = stageCompanies.findIndex((c) => c.id === activeId)
      const newIndex = stageCompanies.findIndex((c) => c.id === overId)

      const reordered = arrayMove(stageCompanies, oldIndex, newIndex)
      const otherCompanies = companies.filter((c) => c.stageId !== activeCompany.stageId)

      setCompanies([...otherCompanies, ...reordered])
    }
  }

  const openAddDialog = () => {
    setEditingCompany(null)
    setFormData({
      name: "",
      targetAmount: 0,
      contactName: "",
      email: "",
      notes: "",
      stageId: "research",
    })
    setDialogOpen(true)
  }

  const openEditDialog = (company: Company) => {
    setEditingCompany(company)
    setFormData({
      name: company.name,
      targetAmount: company.targetAmount,
      contactName: company.contactName,
      email: company.email,
      notes: company.notes,
      stageId: company.stageId,
    })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editingCompany) {
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === editingCompany.id
            ? { ...c, ...formData }
            : c
        )
      )
    } else {
      const newCompany: Company = {
        id: `c${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      }
      setCompanies((prev) => [...prev, newCompany])
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (editingCompany) {
      setCompanies((prev) => prev.filter((c) => c.id !== editingCompany.id))
      setDialogOpen(false)
    }
  }

  const totalPipelineValue = companies.reduce((sum, c) => sum + c.targetAmount, 0)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h1 className="text-2xl font-bold">Pipelines</h1>
          <p className="text-sm text-muted-foreground">
            Total Pipeline Value: {formatCurrency(totalPipelineValue)}
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Icon name="Add" size={16} className="mr-2" />
          New Investor
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto p-4 pr-5 pb-5 mr-5 mb-5">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-wrap gap-4 h-full">
            {stages.map((stage) => {
              const stageCompanies = companies.filter((c) => c.stageId === stage.id)
              const totalAmount = stageCompanies.reduce((sum, c) => sum + c.targetAmount, 0)
              return (
                <StageColumn
                  key={stage.id}
                  stage={stage}
                  companies={stageCompanies}
                  onEditCompany={openEditDialog}
                  totalAmount={totalAmount}
                />
              )
            })}
          </div>
          <DragOverlay>
            {activeCompany ? <DragOverlayCard company={activeCompany} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingCompany ? "Edit Investor" : "Add New Investor"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Company Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Sequoia Capital"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="targetAmount">Target Amount</Label>
              <Input
                id="targetAmount"
                type="number"
                value={formData.targetAmount}
                onChange={(e) =>
                  setFormData({ ...formData, targetAmount: Number(e.target.value) })
                }
                placeholder="500000"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="contactName">Contact Name</Label>
                <Input
                  id="contactName"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  placeholder="John Smith"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="stage">Stage</Label>
              <Select
                value={formData.stageId}
                onValueChange={(value) => setFormData({ ...formData, stageId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", stage.color)} />
                        {stage.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes..."
              />
            </div>
          </div>
          <DialogFooter className="flex justify-between">
            {editingCompany && (
              <Button variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {editingCompany ? "Save Changes" : "Add Investor"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
