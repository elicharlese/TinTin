"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useReducedMotion } from "@/lib/animations"

interface MobileOptimizedProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  enableSwipe?: boolean
  swipeThreshold?: number
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  pullToRefresh?: boolean
  onRefresh?: () => void
  refreshing?: boolean
}

export const MobileOptimized = React.forwardRef<HTMLDivElement, MobileOptimizedProps>(
  ({ 
    className, 
    children, 
    enableSwipe = false, 
    swipeThreshold = 50,
    onSwipeLeft,
    onSwipeRight,
    pullToRefresh = false,
    onRefresh,
    refreshing = false,
    ...props 
  }, ref) => {
    const reducedMotion = useReducedMotion()
    const [touchStart, setTouchStart] = React.useState<{ x: number; y: number } | null>(null)
    const [pullDistance, setPullDistance] = React.useState(0)

    const handleTouchStart = (e: React.TouchEvent) => {
      if (!enableSwipe && !pullToRefresh) return
      setTouchStart({
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      })
      setPullDistance(0)
    }

    const handleTouchMove = (e: React.TouchEvent) => {
      if (!touchStart) return

      const touchEnd = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      }

      const deltaX = touchEnd.x - touchStart.x
      const deltaY = touchEnd.y - touchStart.y

      // Handle pull to refresh
      if (pullToRefresh && deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX)) {
        e.preventDefault()
        setPullDistance(Math.min(deltaY, 120))
      }
    }

    const handleTouchEnd = (e: React.TouchEvent) => {
      if (!touchStart) return

      const touchEnd = {
        x: e.changedTouches[0].clientX,
        y: e.changedTouches[0].clientY
      }

      const deltaX = touchEnd.x - touchStart.x
      const deltaY = touchEnd.y - touchStart.y

      // Handle swipe gestures
      if (enableSwipe) {
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > swipeThreshold) {
          if (deltaX > 0 && onSwipeRight) {
            onSwipeRight()
          } else if (deltaX < 0 && onSwipeLeft) {
            onSwipeLeft()
          }
        }
      }

      // Handle pull to refresh
      if (pullToRefresh && pullDistance > 80 && onRefresh) {
        onRefresh()
      }

      setTouchStart(null)
      setPullDistance(0)
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden",
          className
        )}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        {...props}
      >
        {/* Pull to refresh indicator */}
        {pullToRefresh && (
          <div 
            className={cn(
              "absolute top-0 left-0 right-0 z-50 flex items-center justify-center bg-primary/10 backdrop-blur-sm border-b border-border/50 transition-transform",
              pullDistance > 0 ? "translate-y-0" : "-translate-y-full"
            )}
            style={{ 
              height: `${Math.min(pullDistance, 120)}px`,
              opacity: pullDistance / 120
            }}
          >
            <div className={cn(
              "flex items-center gap-2 text-primary",
              refreshing && !reducedMotion && "animate-spin"
            )}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
              </svg>
              <span className="text-sm font-medium">
                {refreshing ? "Refreshing..." : pullDistance > 80 ? "Release to refresh" : "Pull to refresh"}
              </span>
            </div>
          </div>
        )}

        {/* Content */}
        <div className={cn(
          "transition-transform",
          pullToRefresh && pullDistance > 0 && !reducedMotion && "duration-200"
        )} style={{ 
          transform: pullToRefresh ? `translateY(${Math.min(pullDistance, 120)}px)` : undefined 
        }}>
          {children}
        </div>
      </div>
    )
  }
)
MobileOptimized.displayName = "MobileOptimized"

// Touch-friendly button component
interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline"
  size?: "sm" | "default" | "lg"
  haptic?: boolean
}

export const TouchButton = React.forwardRef<HTMLButtonElement, TouchButtonProps>(
  ({ className, variant = "default", size = "default", haptic = false, children, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (haptic && 'vibrate' in navigator) {
        navigator.vibrate(10)
      }
      props.onClick?.(e)
    }

    return (
      <button
        ref={ref}
        className={cn(
          // Touch-friendly sizing (minimum 44x44)
          "min-h-[44px] min-w-[44px] flex items-center justify-center",
          "rounded-lg font-medium transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "active:scale-[0.98]",
          "touch-manipulation", // Prevents 300ms delay
          
          // Variants
          variant === "default" && "bg-primary text-primary-foreground hover:bg-primary/90",
          variant === "ghost" && "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          variant === "outline" && "border border-border bg-background hover:bg-muted/50",
          
          // Sizes
          size === "sm" && "px-3 py-2 text-sm",
          size === "default" && "px-4 py-3",
          size === "lg" && "px-6 py-4 text-lg",
          
          className
        )}
        onClick={handleClick}
        {...props}
      >
        {children}
      </button>
    )
  }
)
TouchButton.displayName = "TouchButton"

// Mobile-optimized card with swipe actions
interface SwipeableCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  leftAction?: {
    icon: React.ReactNode
    label: string
    onClick: () => void
    color?: string
  }
  rightAction?: {
    icon: React.ReactNode
    label: string
    onClick: () => void
    color?: string
  }
}

export const SwipeableCard = React.forwardRef<HTMLDivElement, SwipeableCardProps>(
  ({ className, children, leftAction, rightAction, ...props }, ref) => {
    const [translateX, setTranslateX] = React.useState(0)
    const [isDragging, setIsDragging] = React.useState(false)
    const startX = React.useRef(0)

    const handleTouchStart = (e: React.TouchEvent) => {
      startX.current = e.touches[0].clientX - translateX
      setIsDragging(true)
    }

    const handleTouchMove = (e: React.TouchEvent) => {
      if (!isDragging) return
      
      const currentX = e.touches[0].clientX
      const deltaX = currentX - startX.current
      
      // Limit swipe distance
      const maxSwipe = 100
      const clampedX = Math.max(-maxSwipe, Math.min(maxSwipe, deltaX))
      setTranslateX(clampedX)
    }

    const handleTouchEnd = () => {
      if (!isDragging) return
      
      const threshold = 50
      let finalX = 0
      
      if (Math.abs(translateX) > threshold) {
        if (translateX > 0 && leftAction) {
          finalX = 100
          setTimeout(() => {
            leftAction.onClick()
            setTranslateX(0)
          }, 200)
        } else if (translateX < 0 && rightAction) {
          finalX = -100
          setTimeout(() => {
            rightAction.onClick()
            setTranslateX(0)
          }, 200)
        }
      }
      
      if (finalX === 0) {
        setTranslateX(0)
      }
      setIsDragging(false)
    }

    return (
      <div 
        ref={ref}
        className={cn("relative overflow-hidden", className)}
        {...props}
      >
        {/* Left action */}
        {leftAction && (
          <div 
            className={cn(
              "absolute left-0 top-0 bottom-0 flex items-center px-4 text-white",
              leftAction.color || "bg-blue-500"
            )}
            style={{ 
              width: `${Math.max(0, translateX)}px`,
              opacity: translateX > 0 ? 1 : 0
            }}
          >
            <div className="flex items-center gap-2">
              {leftAction.icon}
              <span className="text-sm font-medium">{leftAction.label}</span>
            </div>
          </div>
        )}

        {/* Right action */}
        {rightAction && (
          <div 
            className={cn(
              "absolute right-0 top-0 bottom-0 flex items-center px-4 text-white justify-end",
              rightAction.color || "bg-red-500"
            )}
            style={{ 
              width: `${Math.max(0, -translateX)}px`,
              opacity: translateX < 0 ? 1 : 0
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{rightAction.label}</span>
              {rightAction.icon}
            </div>
          </div>
        )}

        {/* Card content */}
        <div
          className={cn(
            "relative bg-card border border-border rounded-lg shadow-sm transition-transform duration-200",
            isDragging && "shadow-md"
          )}
          style={{ transform: `translateX(${translateX}px)` }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {children}
        </div>
      </div>
    )
  }
)
SwipeableCard.displayName = "SwipeableCard"
