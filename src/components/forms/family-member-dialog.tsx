"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FamilyMemberForm } from "@/components/forms/family-member-form"
import { CreateFamilyMember, UpdateFamilyMember } from "@/lib/schemas"

interface FamilyMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  member?: Partial<CreateFamilyMember & UpdateFamilyMember>
  onSubmit: (data: CreateFamilyMember | UpdateFamilyMember) => Promise<void>
}

export function FamilyMemberDialog({ open, onOpenChange, member, onSubmit }: FamilyMemberDialogProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (data: CreateFamilyMember | UpdateFamilyMember) => {
    setIsLoading(true)
    try {
      await onSubmit(data)
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving family member:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {member?.id ? "Edit Family Member" : "Add Family Member"}
          </DialogTitle>
        </DialogHeader>
        <FamilyMemberForm
          member={member}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  )
}