"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animations, useReducedMotion } from "@/lib/animations"

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "default" | "primary" | "secondary" | "muted"
  speed?: "slow" | "normal" | "fast"
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
  xl: "h-12 w-12",
}

const variantClasses = {
  default: "border-primary border-t-transparent",
  primary: "border-primary border-t-transparent",
  secondary: "border-secondary border-t-transparent",
  muted: "border-muted-foreground border-t-transparent",
}

const speedClasses = {
  slow: animations.rotate.spinSlow,
  normal: "animate-spin",
  fast: "animate-spin duration-75",
}

export const LoadingSpinner = React.forwardRef<HTMLDivElement, LoadingSpinnerProps>(
  ({ className, size = "md", variant = "default", speed = "normal", ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          "inline-block rounded-full border-2",
          sizeClasses[size],
          variantClasses[variant],
          !reducedMotion && speedClasses[speed],
          className
        )}
        {...props}
      />
    )
  }
)
LoadingSpinner.displayName = "LoadingSpinner"

interface BreathingLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg"
  children?: React.ReactNode
}

export const BreathingLoader = React.forwardRef<HTMLDivElement, BreathingLoaderProps>(
  ({ className, size = "md", children, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center justify-center",
          size === "sm" && "p-2",
          size === "md" && "p-4",
          size === "lg" && "p-6",
          !reducedMotion && animations.breathing.breathe,
          className
        )}
        {...props}
      >
        {children || <LoadingSpinner size={size} />}
      </div>
    )
  }
)
BreathingLoader.displayName = "BreathingLoader"