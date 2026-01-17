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
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Plus, Edit, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface KanbanColumn<T = any> {
  id: string
  title: string
  color?: string
  icon?: React.ComponentType<any>
  description?: string
  accent?: string
  badgeClass?: string
  items: T[]
}

export interface KanbanItem {
  id: string
  title: string
  description?: string
  priority?: 'low' | 'medium' | 'high'
  status?: string
  metadata?: Record<string, any>
}

export interface KanbanBoardProps<T extends KanbanItem> {
  columns: KanbanColumn<T>[]
  onItemMove?: (itemId: string, fromColumnId: string, toColumnId: string) => void
  onItemEdit?: (item: T) => void
  onItemDelete?: (itemId: string) => void
  onAddItem?: (columnId: string) => void
  renderItem?: (item: T) => React.ReactNode
  searchPlaceholder?: string
  filterOptions?: { value: string; label: string }[]
  sortOptions?: { value: string; label: string }[]
  onSearch?: (query: string) => void
  onFilter?: (filter: string) => void
  onSort?: (sort: string) => void
  toast?: (options: { title: string; description?: string; variant?: "default" | "destructive" }) => void
  className?: string
}

function DroppableColumn<T extends KanbanItem>({
  column,
  children,
  onAddItem
}: {
  column: KanbanColumn<T>
  children: React.ReactNode
  onAddItem?: (columnId: string) => void
}) {
  const { setNodeRef } = useDroppable({ id: column.id })

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/30 bg-card/70 p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur",
        column.color || "bg-gradient-to-b from-background/70 to-background/40"
      )}
    >
      {column.accent && (
        <div className={cn("pointer-events-none absolute inset-2 rounded-2xl opacity-60 blur-3xl", column.accent)} />
      )}
      <div className="relative z-10 mb-4 flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-sm font-semibold">
            {column.icon && <column.icon className="h-5 w-5 text-primary" />}
            <span>{column.title}</span>
          </div>
          {column.description && (
            <p className="text-xs text-muted-foreground/80">{column.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={cn(
              "rounded-full border border-border/40 bg-background/80 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase",
              column.badgeClass
            )}
          >
            {column.items.length}
          </Badge>
          {onAddItem && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAddItem(column.id)}
              className="h-6 w-6 p-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
      <div ref={setNodeRef} className="relative z-10 space-y-3">
        {children}
      </div>
    </div>
  )
}

function SortableKanbanCard<T extends KanbanItem>({
  item,
  onEdit,
  onDelete,
  renderItem
}: {
  item: T
  onEdit?: (item: T) => void
  onDelete?: (itemId: string) => void
  renderItem?: (item: T) => React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const priorityColors = {
    low: 'border-green-300 text-green-700',
    medium: 'border-yellow-300 text-yellow-700',
    high: 'border-red-300 text-red-700'
  }

  if (renderItem) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`cursor-pointer transition-all duration-200 hover:shadow-md border-l-4 ${
          isDragging ? "opacity-50 rotate-2 shadow-lg" : "opacity-100"
        } ${
          item.priority ? `border-l-${item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'yellow' : 'green'}-500` : 'border-l-primary'
        }`}
        {...attributes}
        {...listeners}
      >
        {renderItem(item)}
      </div>
    )
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`cursor-pointer transition-all duration-200 hover:shadow-md border-l-4 ${
        isDragging ? "opacity-50 rotate-2 shadow-lg" : "opacity-100"
      } ${
        item.priority ? `border-l-${item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'yellow' : 'green'}-500` : 'border-l-primary'
      }`}
      {...attributes}
      {...listeners}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-semibold text-sm leading-tight">{item.title}</h4>
            {item.description && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
            )}
          </div>
          <div className="flex gap-1 ml-2">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation()
                  onEdit(item)
                }}
              >
                <Edit className="h-3 w-3" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(item.id)
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          {item.priority && (
            <Badge variant="outline" className={`text-xs ${priorityColors[item.priority]}`}>
              {item.priority.toUpperCase()}
            </Badge>
          )}
          {item.metadata && Object.keys(item.metadata).length > 0 && (
            <div className="text-xs text-muted-foreground">
              {Object.entries(item.metadata).map(([key, value]) => (
                <span key={key} className="mr-2">{key}: {String(value)}</span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function KanbanBoard<T extends KanbanItem>({
  columns,
  onItemMove,
  onItemEdit,
  onItemDelete,
  onAddItem,
  renderItem,
  searchPlaceholder = "Search items...",
  filterOptions,
  sortOptions,
  onSearch,
  onFilter,
  onSort,
  toast,
  className = ""
}: KanbanBoardProps<T>) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterValue, setFilterValue] = useState('all')
  const [sortValue, setSortValue] = useState('name')
  const [activeItem, setActiveItem] = useState<T | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: any) => {
    const { active } = event
    // Find the item across all columns
    for (const column of columns) {
      const item = column.items.find(i => i.id === active.id)
      if (item) {
        setActiveItem(item)
        break
      }
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveItem(null)

    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeId === overId) return

    // Find source column
    let sourceColumnId = ''
    for (const column of columns) {
      if (column.items.some(item => item.id === activeId)) {
        sourceColumnId = column.id
        break
      }
    }

    // Check if dropped on a column
    const targetColumn = columns.find(col => col.id === overId)
    if (targetColumn) {
      if (sourceColumnId !== overId) {
        onItemMove?.(activeId, sourceColumnId, overId)
      }
      return
    }

    // Check if dropped on another item
    let targetColumnId = ''
    for (const column of columns) {
      if (column.items.some(item => item.id === overId)) {
        targetColumnId = column.id
        break
      }
    }

    if (sourceColumnId !== targetColumnId) {
      onItemMove?.(activeId, sourceColumnId, targetColumnId)
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    onSearch?.(query)
  }

  const handleFilter = (filter: string) => {
    setFilterValue(filter)
    onFilter?.(filter)
  }

  const handleSort = (sort: string) => {
    setSortValue(sort)
    onSort?.(sort)
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Controls */}
      {(onSearch || onFilter || onSort) && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/40 bg-background/80 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {onSearch && (
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            )}
            <div className="flex gap-2">
              {onFilter && filterOptions && (
                <Select value={filterValue} onValueChange={handleFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {filterOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {onSort && sortOptions && (
                <Select value={sortValue} onValueChange={handleSort}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        collisionDetection={closestCorners}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {columns.map((column) => (
            <DroppableColumn
              key={column.id}
              column={column}
              onAddItem={onAddItem}
            >
              <SortableContext
                items={column.items.map(item => item.id)}
                strategy={verticalListSortingStrategy}
              >
                {column.items.map((item) => (
                  <SortableKanbanCard
                    key={item.id}
                    item={item}
                    onEdit={onItemEdit}
                    onDelete={onItemDelete}
                    renderItem={renderItem}
                  />
                ))}
              </SortableContext>
            </DroppableColumn>
          ))}
        </div>

        <DragOverlay>
          {activeItem && (
            <div className="rotate-3 opacity-90">
              {renderItem ? renderItem(activeItem) : (
                <SortableKanbanCard
                  item={activeItem}
                  onEdit={onItemEdit}
                  onDelete={onItemDelete}
                />
              )}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}