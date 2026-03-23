import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { animations, useReducedMotion } from "@/lib/animations"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] relative overflow-hidden group",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.98] relative overflow-hidden group",
        outline:
          "border border-primary/40 text-primary bg-transparent hover:bg-primary/10 dark:hover:bg-primary/20 active:scale-[0.98] relative overflow-hidden group",
        secondary:
          "bg-primary/15 text-primary hover:bg-primary/25 dark:bg-primary/25 dark:hover:bg-primary/35 active:scale-[0.98] relative overflow-hidden group",
        ghost: "text-primary hover:bg-primary/10 dark:hover:bg-primary/20 active:scale-[0.98] relative overflow-hidden group",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-green-500 text-white hover:bg-green-600 active:scale-[0.98] relative overflow-hidden group",
        warning: "bg-yellow-500 text-white hover:bg-yellow-600 active:scale-[0.98] relative overflow-hidden group",
        breathing: "bg-primary text-primary-foreground hover:bg-primary/90 relative overflow-hidden group",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-lg px-4",
        lg: "h-12 rounded-lg px-8",
        xl: "h-14 rounded-lg px-10 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  breathing?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, breathing = false, loading = false, children, ...props }, ref) => {
    const reducedMotion = useReducedMotion()
    const Comp = asChild ? Slot : "button"

    const isBreathing = breathing && variant === "breathing" && !reducedMotion && !loading

    const buttonContent = (
      <>
        {loading && (
          <div className="mr-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
        )}
        {children}
      </>
    )

    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size, className }),
          isBreathing && animations.breathing.breathe,
          loading && "cursor-not-allowed"
        )}
        ref={ref}
        disabled={loading || props.disabled}
        {...props}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-full transition-transform duration-700 ease-out pointer-events-none" />
        
        {asChild ? <span className="contents">{buttonContent}</span> : buttonContent}
      </Comp>
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }

