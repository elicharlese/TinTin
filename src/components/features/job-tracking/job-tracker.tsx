"use client"

import { useRef, useState } from "react"
import { useJobStore } from "@/hooks/use-job-store"
import { KanbanBoard } from "@/components/features/job-tracking/kanban-board"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Upload, BarChart3 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export function JobTracker() {
  const { jobs, exportJobs, importJobs, addJob, updateJob, deleteJob } = useJobStore()
  const [showStats, setShowStats] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const addJobTriggerRef = useRef<(() => void) | null>(null)

  const handleExport = () => {
    const data = exportJobs()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `job-tracker-export-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Export successful",
      description: "Job data has been exported to a file.",
    })
  }

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const data = e.target?.result as string
      if (importJobs(data)) {
        toast({
          title: "Import successful",
          description: "Job data has been imported.",
        })
      } else {
        toast({
          variant: "destructive",
          title: "Import failed",
          description: "Invalid file format.",
        })
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  // Calculate statistics
  const totalApplications = jobs.length
  const appliedCount = jobs.filter(job => job.status === 'applied').length
  const interviewCount = jobs.filter(job => job.status === 'interview_scheduled').length
  const offerCount = jobs.filter(job => job.status === 'offer_received').length
  const rejectedCount = jobs.filter(job => job.status === 'rejected').length
  const archivedCount = jobs.filter(job => job.status === 'archived').length

  const successRate = totalApplications > 0 ? ((offerCount / totalApplications) * 100).toFixed(1) : '0'

  return (
    <div className="space-y-6 rounded-2xl border border-border/40 bg-card/40 p-4 sm:p-6 shadow-sm">
      {/* Header with search and actions */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-lg font-semibold">Occupations</h2>
          <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
            <div className="flex-1">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground" />
                <Input
                  placeholder="Search jobs by title, company, status, or priority..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 self-start lg:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStats(!showStats)}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                {showStats ? "Hide Stats" : "Show Stats"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  aria-label="Import job data"
                />
                <Button variant="outline" size="sm" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Import
                </Button>
              </div>
              <Button size="sm" onClick={() => addJobTriggerRef.current?.()}>
                + Add Job
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Dashboard */}
      {showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Application Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{appliedCount}</div>
                <div className="text-sm text-muted-foreground">Applied</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{interviewCount}</div>
                <div className="text-sm text-muted-foreground">Interviews</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{offerCount}</div>
                <div className="text-sm text-muted-foreground">Offers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{rejectedCount + archivedCount}</div>
                <div className="text-sm text-muted-foreground">Closed</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="text-center">
                <div className="text-xl font-bold text-primary">{successRate}%</div>
                <div className="text-sm text-muted-foreground">Success Rate (Offers/Total)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Kanban Board */}
      <KanbanBoard
        jobs={jobs}
        addJob={addJob}
        updateJob={updateJob}
        deleteJob={deleteJob}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        hideControls
        registerAddJobTrigger={(fn) => {
          addJobTriggerRef.current = fn
        }}
      />
    </div>
  )
}