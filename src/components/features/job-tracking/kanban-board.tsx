"use client"

import { useState } from "react"
import {
  DndContext,
  DragEndEvent,
  DragMoveEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { Job, JobColumn, JobStatus } from "@/lib/job-types"
import { JobCard } from "@/components/features/job-tracking/job-card"
import { JobModal } from "@/components/forms/job-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { CSS } from "@dnd-kit/utilities"

interface KanbanBoardProps {
  jobs: Job[]
  addJob: (job: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateJob: (id: string, job: Partial<Omit<Job, 'id' | 'createdAt' | 'updatedAt'>>) => boolean
  deleteJob: (id: string) => boolean
  searchQuery?: string
  onSearchChange?: (value: string) => void
  hideControls?: boolean
  registerAddJobTrigger?: (fn: () => void) => void
}

const columns: JobColumn[] = [
  { id: 'applied', title: 'Applied', jobs: [] },
  { id: 'interview_scheduled', title: 'Interview Scheduled', jobs: [] },
  { id: 'offer_received', title: 'Offer Received', jobs: [] },
  { id: 'rejected', title: 'Rejected', jobs: [] },
  { id: 'archived', title: 'Archived', jobs: [] },
]

function DroppableColumn({ id, children }: { id: JobStatus; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id })

  return (
    <div ref={setNodeRef} data-column-id={id}>
      {children}
    </div>
  )
}

function SortableJobCard({ job, onEdit, onDelete }: { job: Job; onEdit: (job: Job) => void; onDelete: (jobId: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: job.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-50" : "opacity-100"}
      {...attributes}
      {...listeners}
    >
      <JobCard job={job} onEdit={onEdit} onDelete={onDelete} />
    </div>
  )
}

export function KanbanBoard({ jobs, addJob, updateJob, deleteJob, searchQuery, onSearchChange, hideControls = false, registerAddJobTrigger }: KanbanBoardProps) {
  const [activeJob, setActiveJob] = useState<Job | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [internalSearchQuery, setInternalSearchQuery] = useState("")
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  // Group jobs by status
  const effectiveSearchQuery = searchQuery ?? internalSearchQuery
  const handleSearchChange = onSearchChange ?? setInternalSearchQuery

  const groupedJobs = columns.map(column => ({
    ...column,
    jobs: jobs.filter(job => job.status === column.id)
  }))

  // Filter jobs based on search
  const filteredJobs = groupedJobs.map(column => ({
    ...column,
    jobs: column.jobs.filter(job =>
      job.title.toLowerCase().includes(effectiveSearchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(effectiveSearchQuery.toLowerCase()) ||
      job.status.toLowerCase().includes(effectiveSearchQuery.toLowerCase()) ||
      job.priority.toLowerCase().includes(effectiveSearchQuery.toLowerCase())
    )
  }))

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const job = jobs.find(j => j.id === active.id)
    setActiveJob(job || null)
  }

  const handleDragOver = (_event: DragOverEvent) => {}

  const handleDragMove = (_event: DragMoveEvent) => {}

  const handleDragCancel = () => {
    setActiveJob(null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    setActiveJob(null)

    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    if (activeId === overId) return

    const activeJob = jobs.find(job => job.id === activeId)
    if (!activeJob) return

    const isOverColumn = columns.some(col => col.id === overId)
    if (isOverColumn) {
      const newStatus = overId as JobStatus
      if (activeJob.status !== newStatus) {
        updateJob(activeId, { status: newStatus })
      }

      return
    }

    const overJob = jobs.find(job => job.id === overId)
    if (overJob && activeJob.status !== overJob.status) {
      updateJob(activeId, { status: overJob.status })
    }
  }

  const handleAddJob = () => {
    setEditingJob(null)
    setIsModalOpen(true)
  }

  if (registerAddJobTrigger) {
    registerAddJobTrigger(handleAddJob)
  }

  const handleEditJob = (job: Job) => {
    setEditingJob(job)
    setIsModalOpen(true)
  }

  const handleDeleteJob = (jobId: string) => {
    setDeleteJobId(jobId)
  }

  const confirmDelete = () => {
    if (deleteJobId) {
      deleteJob(deleteJobId)
      setDeleteJobId(null)
    }
  }

  const handleSaveJob = (jobData: Omit<Job, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    if (editingJob) {
      // Update existing job
      updateJob(editingJob.id, jobData)
    } else {
      // Add new job
      addJob({ ...jobData, status: 'applied' })
    }
  }

  return (
    <div className="space-y-4">
      {!hideControls && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/40 bg-muted/20 p-3 shadow-sm md:flex-row md:items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search jobs by title, company, status, or priority..."
              value={effectiveSearchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex justify-end md:justify-start">
            <Button onClick={handleAddJob} size="sm" className="w-full md:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Job
            </Button>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        collisionDetection={closestCorners}
      >
        <div className="-mx-1 px-1 overflow-x-auto">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:flex lg:min-w-max">
            {filteredJobs.map((column) => (
              <div key={column.id} className="space-y-3 lg:w-72 lg:flex-none">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-semibold text-sm text-foreground">{column.title}</h3>
                  <span className="rounded-full border border-border/40 bg-background px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    {column.jobs.length}
                  </span>
                </div>
                <DroppableColumn id={column.id}>
                  <div className="min-h-[400px] rounded-2xl border border-border/30 bg-muted/20 p-4 space-y-3 shadow-sm">
                    <SortableContext
                      items={column.jobs.map(job => job.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {column.jobs.map((job) => (
                        <SortableJobCard
                          key={job.id}
                          job={job}
                          onEdit={handleEditJob}
                          onDelete={handleDeleteJob}
                        />
                      ))}
                    </SortableContext>
                  </div>
                </DroppableColumn>
              </div>
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeJob ? (
            <div className="rotate-3 opacity-90">
              <JobCard job={activeJob} onEdit={() => {}} onDelete={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Modals */}
      <JobModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveJob}
        job={editingJob}
      />

      <AlertDialog open={!!deleteJobId} onOpenChange={() => setDeleteJobId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this job application? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}