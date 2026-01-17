"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { Job } from "@/lib/job-types"

interface JobStore {
  jobs: Job[]
  addJob: (job: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateJob: (id: string, job: Partial<Omit<Job, 'id' | 'createdAt' | 'updatedAt'>>) => boolean
  deleteJob: (id: string) => boolean
  getJobsByStatus: (status: string) => Job[]
  exportJobs: () => string
  importJobs: (data: string) => boolean
}

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      jobs: [],

      addJob: (jobData) => {
        const id = crypto.randomUUID()
        const now = new Date().toISOString()

        set((state) => ({
          jobs: [
            ...state.jobs,
            {
              ...jobData,
              id,
              createdAt: now,
              updatedAt: now,
            },
          ],
        }))

        return id
      },

      updateJob: (id, jobData) => {
        const now = new Date().toISOString()

        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id
              ? { ...job, ...jobData, updatedAt: now }
              : job
          ),
        }))

        return true
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.id !== id),
        }))

        return true
      },

      getJobsByStatus: (status) => {
        return get().jobs.filter((job) => job.status === status)
      },

      exportJobs: () => {
        const state = get()
        const data = {
          jobs: state.jobs,
          exportDate: new Date().toISOString(),
          version: "1.0.0",
        }

        return JSON.stringify(data)
      },

      importJobs: (data) => {
        try {
          const parsedData = JSON.parse(data)

          if (!parsedData.jobs || !Array.isArray(parsedData.jobs)) {
            return false
          }

          set({
            jobs: parsedData.jobs,
          })

          return true
        } catch (error) {
          return false
        }
      },
    }),
    {
      name: "job-tracker-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        jobs: state.jobs,
      }),
    },
  ),
)