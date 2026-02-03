"use client"

import AppLayout from "@/components/app-layout"
import { FamilyMembersPage } from "@/components/features/family/FamilyMembersPage"

export default function FamilyRoute() {
  return (
    <AppLayout>
      <FamilyMembersPage />
    </AppLayout>
  )
}
