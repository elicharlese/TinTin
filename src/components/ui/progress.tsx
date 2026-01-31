"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"
import { animations, useReducedMotion } from "@/lib/animations"

interface ProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  indicatorClassName?: string
  variant?: "default" | "success" | "warning" | "error" | "animated"
  size?: "sm" | "md" | "lg"
  showPercentage?: boolean
}

const sizeClasses = {
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
}

const variantClasses = {
  default: "bg-muted",
  success: "bg-muted",
  warning: "bg-muted",
  error: "bg-muted",
  animated: "bg-muted",
}

const indicatorVariantClasses = {
  default: "bg-primary",
  success: "bg-green-500",
  warning: "bg-yellow-500",
  error: "bg-red-500",
  animated: "bg-gradient-to-r from-primary via-primary/80 to-primary animate-shimmer",
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(({
  className,
  value,
  indicatorClassName,
  variant = "default",
  size = "md",
  showPercentage = false,
  ...props
}, ref) => {
  const reducedMotion = useReducedMotion()
  const [animatedValue, setAnimatedValue] = React.useState(0)

  React.useEffect(() => {
    if (reducedMotion) {
      setAnimatedValue(value || 0)
      return
    }

    const timer = setTimeout(() => {
      setAnimatedValue(value || 0)
    }, 100)

    return () => clearTimeout(timer)
  }, [value, reducedMotion])

  return (
    <div className="relative">
      <ProgressPrimitive.Root
        ref={ref}
        className={cn(
          "relative w-full overflow-hidden rounded-full",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full w-full flex-1 transition-all duration-500 ease-out",
            indicatorVariantClasses[variant],
            indicatorClassName
          )}
          style={{ transform: `translateX(-${100 - animatedValue}%)` }}
        />
      </ProgressPrimitive.Root>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-foreground/80">
            {Math.round(animatedValue)}%
          </span>
        </div>
      )}
    </div>
  )
})
Progress.displayName = ProgressPrimitive.Root.displayName

interface CircularProgressProps {
  value?: number
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "default" | "success" | "warning" | "error"
  thickness?: number
  showPercentage?: boolean
  className?: string
}

export const CircularProgress = ({
  value = 0,
  size = "md",
  variant = "default",
  thickness = 4,
  showPercentage = false,
  className
}: CircularProgressProps) => {
  const reducedMotion = useReducedMotion()
  const [animatedValue, setAnimatedValue] = React.useState(0)

  React.useEffect(() => {
    if (reducedMotion) {
      setAnimatedValue(value)
      return
    }

    const timer = setTimeout(() => {
      setAnimatedValue(value)
    }, 100)

    return () => clearTimeout(timer)
  }, [value, reducedMotion])

  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-16 w-16",
    xl: "h-20 w-20",
  }

  const radius = {
    sm: 12,
    md: 18,
    lg: 24,
    xl: 30,
  }[size]

  const circumference = 2 * Math.PI * radius
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference

  const variantColors = {
    default: "stroke-primary",
    success: "stroke-green-500",
    warning: "stroke-yellow-500",
    error: "stroke-red-500",
  }

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        className={cn("transform -rotate-90", sizeClasses[size])}
        viewBox={`0 0 ${radius * 2 + thickness} ${radius * 2 + thickness}`}
      >
        {/* Background circle */}
        <circle
          cx={radius + thickness / 2}
          cy={radius + thickness / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={thickness}
          fill="none"
          className="text-muted-foreground/20"
        />
        {/* Progress circle */}
        <circle
          cx={radius + thickness / 2}
          cy={radius + thickness / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={thickness}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={cn(
            variantColors[variant],
            "transition-all duration-500 ease-out"
          )}
        />
      </svg>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium">
            {Math.round(animatedValue)}%
          </span>
        </div>
      )}
    </div>
  )
}

interface AnimatedDataProgressProps {
  stages: Array<{
    id: string
    label: string
    progress: number
    status: 'pending' | 'active' | 'completed' | 'error'
    dataFlow?: number // Amount of data processed
  }>
  showDataFlow?: boolean
  className?: string
}

export const AnimatedDataProgress = ({
  stages,
  showDataFlow = true,
  className
}: AnimatedDataProgressProps) => {
  const reducedMotion = useReducedMotion()

  return (
    <div className={cn("space-y-4", className)}>
      {stages.map((stage, index) => (
        <div key={stage.id} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{stage.label}</span>
            <div className="flex items-center gap-2">
              {showDataFlow && stage.dataFlow && (
                <span className="text-xs text-muted-foreground">
                  {stage.dataFlow.toLocaleString()} items
                </span>
              )}
              <span className={cn(
                "text-xs font-medium",
                stage.status === 'completed' && "text-green-600",
                stage.status === 'active' && "text-blue-600",
                stage.status === 'error' && "text-red-600",
                stage.status === 'pending' && "text-muted-foreground"
              )}>
                {Math.round(stage.progress)}%
              </span>
            </div>
          </div>

          <div className="relative">
            <Progress
              value={stage.progress}
              variant={
                stage.status === 'completed' ? 'success' :
                stage.status === 'error' ? 'error' :
                stage.status === 'active' ? 'animated' : 'default'
              }
              size="md"
              className="relative overflow-hidden"
            />

            {/* Data flow animation overlay */}
            {stage.status === 'active' && !reducedMotion && (
              <div className="absolute inset-0 overflow-hidden rounded-full">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent animate-pulse" />
              </div>
            )}

            {/* Stage connector line */}
            {index < stages.length - 1 && (
              <div className="absolute left-1/2 top-full w-px h-4 bg-border -translate-x-1/2" />
            )}
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 text-xs">
            {stage.status === 'pending' && (
              <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
            )}
            {stage.status === 'active' && (
              <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
            )}
            {stage.status === 'completed' && (
              <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
            )}
            {stage.status === 'error' && (
              <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
            )}
            <span className={cn(
              "capitalize",
              stage.status === 'completed' && "text-green-600",
              stage.status === 'active' && "text-blue-600",
              stage.status === 'error' && "text-red-600",
              stage.status === 'pending' && "text-muted-foreground"
            )}>
              {stage.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

interface DataFlowProgressProps {
  operation: 'import' | 'process' | 'export'
  progress: number
  dataProcessed: number
  totalData?: number
  status: 'idle' | 'active' | 'completed' | 'error'
  message?: string
  className?: string
}

export const DataFlowProgress = ({
  operation,
  progress,
  dataProcessed,
  totalData,
  status,
  message,
  className
}: DataFlowProgressProps) => {
  const reducedMotion = useReducedMotion()

  const getOperationIcon = () => {
    switch (operation) {
      case 'import': return '📥'
      case 'process': return '⚙️'
      case 'export': return '📤'
      default: return '📊'
    }
  }

  const getOperationColor = () => {
    switch (status) {
      case 'active': return 'text-blue-600'
      case 'completed': return 'text-green-600'
      case 'error': return 'text-red-600'
      default: return 'text-muted-foreground'
    }
  }

  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center gap-3 mb-3">
        <div className="text-lg">{getOperationIcon()}</div>
        <div className="flex-1">
          <h4 className="font-medium capitalize">{operation} Progress</h4>
          {message && (
            <p className="text-sm text-muted-foreground">{message}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-sm font-medium">{Math.round(progress)}%</div>
          <div className="text-xs text-muted-foreground">
            {dataProcessed.toLocaleString()}
            {totalData ? ` / ${totalData.toLocaleString()}` : ''} items
          </div>
        </div>
      </div>

      <div className="relative">
        <Progress
          value={progress}
          variant={
            status === 'completed' ? 'success' :
            status === 'error' ? 'error' :
            status === 'active' ? 'animated' : 'default'
          }
          size="lg"
          showPercentage={false}
          className="mb-2"
        />

        {/* Animated data flow effect */}
        {status === 'active' && !reducedMotion && (
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-shimmer" />
            <div className="absolute inset-0">
              <div className="absolute top-0 left-0 h-full w-8 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"
                   style={{
                     animation: 'data-flow 2s ease-in-out infinite',
                     transform: `translateX(${progress - 8}%)`
                   }} />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className={cn("capitalize font-medium", getOperationColor())}>
          {status === 'active' ? 'Processing...' : status}
        </span>
        {status === 'active' && (
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-1 w-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </Card>
  )
}

export { Progress }

