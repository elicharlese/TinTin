import type React from "react"
import { cn } from "@/lib/utils"
import { animations, useReducedMotion } from "@/lib/animations"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "wave" | "shimmer" | "pulse" | "gradient"
  speed?: "slow" | "normal" | "fast"
  animated?: boolean
}

const variantClasses = {
  default: "animate-pulse",
  wave: "relative overflow-hidden bg-muted before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent",
  shimmer: "relative overflow-hidden bg-muted before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
  pulse: "animate-pulse",
  gradient: "relative overflow-hidden bg-gradient-to-br from-muted via-muted/80 to-muted before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-primary/10 before:to-transparent",
}

const speedClasses = {
  slow: "duration-1000",
  normal: "duration-500",
  fast: "duration-300",
}

function Skeleton({
  className,
  variant = "default",
  speed = "normal",
  animated = true,
  ...props
}: SkeletonProps) {
  const reducedMotion = useReducedMotion()

  return (
    <div
      className={cn(
        "rounded-md bg-muted",
        animated && !reducedMotion && variantClasses[variant],
        animated && !reducedMotion && speedClasses[speed],
        variant === "wave" && animated && !reducedMotion && "before:animate-wave",
        variant === "shimmer" && animated && !reducedMotion && "before:animate-shimmer",
        variant === "gradient" && animated && !reducedMotion && "before:animate-gradient-shimmer",
        className
      )}
      {...props}
    />
  )
}

// Skeleton components for common UI patterns
interface SkeletonCardProps {
  className?: string
  showAvatar?: boolean
  lines?: number
}

export const SkeletonCard = ({
  className,
  showAvatar = true,
  lines = 3
}: SkeletonCardProps) => {
  return (
    <div className={cn("p-4 space-y-3", className)}>
      {showAvatar && (
        <div className="flex items-center space-x-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      )}
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            className={cn(
              "h-3",
              i === lines - 1 ? "w-3/4" : "w-full"
            )}
          />
        ))}
      </div>
    </div>
  )
}

interface SkeletonTableProps {
  rows?: number
  columns?: number
  className?: string
}

export const SkeletonTable = ({
  rows = 5,
  columns = 4,
  className
}: SkeletonTableProps) => {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Header */}
      <div className="flex space-x-4">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={`header-${i}`} className="h-4 flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={`cell-${rowIndex}-${colIndex}`}
              className="h-3 flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  )
}

interface SkeletonListProps {
  items?: number
  className?: string
  variant?: "default" | "compact"
}

export const SkeletonList = ({
  items = 5,
  className,
  variant = "default"
}: SkeletonListProps) => {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center space-x-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className={cn(
              "h-3",
              variant === "compact" ? "w-1/2" : "w-full"
            )} />
            {variant === "default" && (
              <Skeleton className="h-3 w-3/4" />
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export { Skeleton }

