"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animations, useReducedMotion } from "@/lib/animations"

interface ShakeProps extends React.HTMLAttributes<HTMLDivElement> {
  trigger?: boolean
  intensity?: "gentle" | "medium" | "strong"
}

export const Shake = React.forwardRef<HTMLDivElement, ShakeProps>(
  ({ className, children, trigger = false, intensity = "medium", ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    const intensityClasses = {
      gentle: "animate-shake",
      medium: "animate-shake",
      strong: "animate-shake",
    }

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && intensityClasses[intensity],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Shake.displayName = "Shake"

interface SuccessPulseProps extends React.HTMLAttributes<HTMLDivElement> {
  trigger?: boolean
}

export const SuccessPulse = React.forwardRef<HTMLDivElement, SuccessPulseProps>(
  ({ className, children, trigger = false, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && "animate-success-pulse",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
SuccessPulse.displayName = "SuccessPulse"

interface ConfettiProps {
  trigger?: boolean
  duration?: number
  particleCount?: number
  colors?: string[]
  className?: string
}

export const Confetti = ({
  trigger = false,
  duration = 3000,
  particleCount = 50,
  colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#ffeaa7", "#dda0dd"],
  className
}: ConfettiProps) => {
  const reducedMotion = useReducedMotion()
  const [particles, setParticles] = React.useState<Array<{
    id: number
    x: number
    y: number
    rotation: number
    color: string
    size: number
  }>>([])

  React.useEffect(() => {
    if (!trigger || reducedMotion) return

    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      rotation: Math.random() * 360,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
    }))

    setParticles(newParticles)

    const timer = setTimeout(() => {
      setParticles([])
    }, duration)

    return () => clearTimeout(timer)
  }, [trigger, particleCount, colors, duration, reducedMotion])

  if (reducedMotion) return null

  return (
    <div className={cn("fixed inset-0 pointer-events-none z-50", className)}>
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute animate-confetti-fall"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            transform: `rotate(${particle.rotation}deg)`,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  )
}

interface BounceInProps extends React.HTMLAttributes<HTMLDivElement> {
  trigger?: boolean
  delay?: number
}

export const BounceIn = React.forwardRef<HTMLDivElement, BounceInProps>(
  ({ className, children, trigger = true, delay = 0, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && "animate-bounce-in",
          className
        )}
        style={{
          animationDelay: delay > 0 ? `${delay}ms` : undefined,
        }}
        {...props}
      >
        {children}
      </div>
    )
  }
)
BounceIn.displayName = "BounceIn"

interface ColorTransitionProps extends React.HTMLAttributes<HTMLDivElement> {
  from?: string
  to?: string
  trigger?: boolean
  duration?: string
}

export const ColorTransition = React.forwardRef<HTMLDivElement, ColorTransitionProps>(
  ({ className, children, from, to, trigger = false, duration = "500ms", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "transition-colors",
          trigger && "duration-500",
          className
        )}
        style={{
          backgroundColor: trigger ? to : from,
          transitionDuration: duration,
        }}
        {...props}
      >
        {children}
      </div>
    )
  }
)
ColorTransition.displayName = "ColorTransition"