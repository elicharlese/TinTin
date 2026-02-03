"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Job, JobPriority } from "@/lib/job-types"
import { Edit, Trash2, Calendar, Briefcase, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

interface JobCardProps {
  job: Job
  onEdit: (job: Job) => void
  onDelete: (jobId: string) => void
}

const priorityColors: Record<JobPriority, string> = {
  low: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  high: "bg-red-100 text-red-800 border-red-200",
}

const priorityIcons: Record<JobPriority, string> = {
  low: "🟢",
  medium: "🟡",
  high: "🔴",
}

export function JobCard({ job, onEdit, onDelete }: JobCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const applicationDate = format(new Date(job.applicationDate), "MMM dd, yyyy")
  const dueDate = job.dueDate ? format(new Date(job.dueDate), "MMM dd, yyyy") : null

  // Calculate progress based on status
  const getProgress = (status: string) => {
    switch (status) {
      case 'applied': return 20
      case 'interview_scheduled': return 40
      case 'offer_received': return 80
      case 'rejected': return 100
      case 'archived': return 100
      default: return 0
    }
  }

  const progress = getProgress(job.status)

  return (
    <Card
      className={cn(
        "group relative transition-all duration-200 hover:shadow-md cursor-pointer border-l-4",
        priorityColors[job.priority],
        isHovered && "shadow-lg"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onEdit(job)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onEdit(job)
        }
      }}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-sm leading-tight">{job.title}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Briefcase className="h-3 w-3" />
              {job.company}
            </p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-70 transition-opacity hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(job)
              }}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-70 transition-opacity hover:opacity-100 text-destructive hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(job.id)
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Applied: {applicationDate}</span>
          <Badge variant="outline" className="text-xs">
            {priorityIcons[job.priority]} {job.priority}
          </Badge>
        </div>

        {dueDate && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            Due: {dueDate}
          </div>
        )}

        {job.notes && (
          <div className="flex items-start gap-1 text-xs text-muted-foreground">
            <FileText className="h-3 w-3 mt-0.5 flex-shrink-0" />
            <p className="line-clamp-2">{job.notes}</p>
          </div>
        )}

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </CardContent>
    </Card>
  )
}