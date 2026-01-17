"use client"

import AppLayout from "@/components/app-layout"
import { JobTracker } from "@/components/features/job-tracking/job-tracker"

export default function OccupationsPage() {
  return (
    <AppLayout>
      <JobTracker />
    </AppLayout>
  )
}