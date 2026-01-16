"use client"

import { ChevronDown, ChevronUp, ArrowUpDown, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type SortDirection = "asc" | "desc"

interface SortableHeaderCellProps {
  label: string
  icon: LucideIcon
  isActive: boolean
  direction?: SortDirection
  onSort: () => void
  align?: "left" | "right"
  className?: string
  buttonClassName?: string
}

export function SortableHeaderCell({
  label,
  icon: Icon,
  isActive,
  direction,
  onSort,
  align = "left",
  className,
  buttonClassName,
}: SortableHeaderCellProps) {
  const SortIcon = !isActive ? ArrowUpDown : direction === "asc" ? ChevronUp : ChevronDown

  return (
    <th
      className={cn(
        "h-12 px-4 text-left align-middle font-semibold text-sm text-primary [&:has([role=checkbox])]:pr-0",
        align === "right" && "text-right",
        className,
      )}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "flex w-full items-center gap-2 text-primary transition-colors duration-fast",
          align === "right" ? "justify-end" : "justify-start",
          "hover:text-primary/80",
          buttonClassName,
        )}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
        <SortIcon className={cn("h-4 w-4", isActive ? "text-primary" : "text-primary/70")} />
      </button>
    </th>
  )
}
