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
import { Customer } from "@/components/pages/customers-page"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, Mail, Phone, Wallet } from "lucide-react"

interface CustomersKanbanBoardProps {
  customers: Customer[]
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void
  onDeleteCustomer: (id: string) => void
  onEditCustomer?: (customer: Customer) => void
}

const columns = [
  { id: 'Prospect', title: 'Prospect', color: 'bg-blue-100' },
  { id: 'Active', title: 'Active', color: 'bg-green-100' },
  { id: 'Onboarding', title: 'Onboarding', color: 'bg-teal-100' },
  { id: 'Inactive', title: 'Inactive', color: 'bg-yellow-100' },
  { id: 'Review', title: 'Review', color: 'bg-purple-100' },
  { id: 'Churned', title: 'Churned', color: 'bg-red-100' },
]

function DroppableColumn({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id })

  return (
    <div ref={setNodeRef} data-column-id={id}>
      {children}
    </div>
  )
}

function SortableCustomerCard({ customer, onEdit, onDelete }: { customer: Customer; onEdit: (customer: Customer) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: customer.id })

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
        <h4 className="font-semibold text-sm truncate text-slate-900">{customer.name}</h4>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onEdit(customer) }}>
            <Edit className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(customer.id) }}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <Mail className="h-3 w-3" />
          <span className="truncate">{customer.email}</span>
        </div>

        {customer.phone && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Phone className="h-3 w-3" />
            <span>{customer.phone}</span>
          </div>
        )}

        {customer.wallet_address && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Wallet className="h-3 w-3" />
            <span className="font-mono truncate">{customer.wallet_address.slice(0, 6)}...{customer.wallet_address.slice(-4)}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs bg-slate-100 text-slate-700 border border-slate-200">
            {customer.customer_id}
          </Badge>
          <span className="text-xs text-gray-500">
            {new Date(customer.signup_date).toLocaleDateString()}
          </span>
        </div>

        {customer.last_activity && (
          <div className="text-xs text-gray-500">
            Last active: {new Date(customer.last_activity).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  )
}

export function CustomersKanbanBoard({ customers, onUpdateCustomer, onDeleteCustomer, onEditCustomer }: CustomersKanbanBoardProps) {
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const groupedCustomers = columns.map(column => ({
    ...column,
    customers: customers.filter(customer => customer.status === column.id)
  }))

  const handleDragStart = (event: any) => {
    const { active } = event
    const customer = customers.find(c => c.id === active.id)
    setActiveCustomer(customer || null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    setActiveCustomer(null)

    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeId === overId) return

    const activeCustomer = customers.find(customer => customer.id === activeId)
    if (!activeCustomer) return

    const isOverColumn = columns.some(col => col.id === overId)
    if (isOverColumn) {
      const newStatus = overId as Customer['status']
      if (activeCustomer.status !== newStatus) {
        onUpdateCustomer(activeId, { status: newStatus })
      }
      return
    }

    const overCustomer = customers.find(customer => customer.id === overId)
    if (overCustomer && activeCustomer.status !== overCustomer.status) {
      onUpdateCustomer(activeId, { status: overCustomer.status })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={closestCorners}
    >
      <div className="overflow-x-auto pb-2">
        <div className="flex gap-6 min-w-fit">
          {groupedCustomers.map((column) => (
            <div key={column.id} className="space-y-4 w-[280px] flex-shrink-0">
              <Card className={`${column.color} border-2`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold flex items-center justify-between text-slate-900">
                    {column.title}
                    <Badge variant="secondary" className="text-xs text-slate-900 bg-white/80">
                      {column.customers.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <DroppableColumn id={column.id}>
                    <div className="min-h-[400px] space-y-3">
                      <SortableContext
                        items={column.customers.map(customer => customer.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {column.customers.map((customer) => (
                          <SortableCustomerCard
                            key={customer.id}
                            customer={customer}
                            onEdit={(cust) => onEditCustomer?.(cust)}
                            onDelete={onDeleteCustomer}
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
      </div>

      <DragOverlay>
        {activeCustomer ? (
          <div className="rotate-3 opacity-90">
            <SortableCustomerCard
              customer={activeCustomer}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}