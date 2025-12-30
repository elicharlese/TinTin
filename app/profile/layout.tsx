import type { ReactNode } from "react"

import AppLayout from "@/components/app-layout"

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <AppLayout>{children}</AppLayout>
}
