"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { animations, useReducedMotion, getResponsiveAnimation } from "@/lib/animations"

interface SlideInProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "left" | "right" | "up" | "down"
  delay?: number
  trigger?: boolean
}

export const SlideIn = React.forwardRef<HTMLDivElement, SlideInProps>(
  ({ className, children, direction = "left", delay = 0, trigger = true, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    const directionClasses = {
      left: animations.slide.inLeft,
      right: animations.slide.inRight,
      up: animations.slide.inUp,
      down: animations.slide.inDown,
    }

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && directionClasses[direction],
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
SlideIn.displayName = "SlideIn"

interface FadeInProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number
  trigger?: boolean
  duration?: string
}

export const FadeIn = React.forwardRef<HTMLDivElement, FadeInProps>(
  ({ className, children, delay = 0, trigger = true, duration = "300ms", ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && animations.fade.in,
          className
        )}
        style={{
          animationDelay: delay > 0 ? `${delay}ms` : undefined,
          animationDuration: duration,
        }}
        {...props}
      >
        {children}
      </div>
    )
  }
)
FadeIn.displayName = "FadeIn"

interface ScaleInProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number
  trigger?: boolean
}

export const ScaleIn = React.forwardRef<HTMLDivElement, ScaleInProps>(
  ({ className, children, delay = 0, trigger = true, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div
        ref={ref}
        className={cn(
          trigger && !reducedMotion && animations.scale.in,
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
ScaleIn.displayName = "ScaleIn"

interface BreathingProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: "gentle" | "normal"
  trigger?: boolean
}

export const Breathing = React.forwardRef<HTMLDivElement, BreathingProps>(
  ({ className, children, intensity = "normal", trigger = true, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    const intensityClasses = {
      gentle: animations.breathing.pulseGentle,
      normal: animations.breathing.breathe,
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
Breathing.displayName = "Breathing"

interface AnimatedIconProps extends React.SVGProps<SVGSVGElement> {
  animation?: "spin" | "spinSlow" | "spinReverse" | "rotate90" | "rotate180" | "breathe"
  trigger?: boolean
}

export const AnimatedIcon = React.forwardRef<SVGSVGElement, AnimatedIconProps>(
  ({ className, animation = "spin", trigger = true, ...props }, ref) => {
    const reducedMotion = useReducedMotion()

    const animationClasses = {
      spin: "animate-spin",
      spinSlow: animations.rotate.spinSlow,
      spinReverse: animations.rotate.spinReverse,
      rotate90: animations.rotate.rotate90,
      rotate180: animations.rotate.rotate180,
      breathe: animations.breathing.breathe,
    }

    return (
      <svg
        ref={ref}
        className={cn(
          trigger && !reducedMotion && animationClasses[animation],
          className
        )}
        {...props}
      />
    )
  }
)
AnimatedIcon.displayName = "AnimatedIcon"

interface StaggeredAnimationProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode[]
  delayStep?: number
  animation?: "fadeIn" | "slideIn" | "scaleIn"
  direction?: "left" | "right" | "up" | "down"
}

export const StaggeredAnimation = React.forwardRef<HTMLDivElement, StaggeredAnimationProps>(
  ({
    className,
    children,
    delayStep = 100,
    animation = "fadeIn",
    direction = "up",
    ...props
  }, ref) => {
    const reducedMotion = useReducedMotion()

    return (
      <div ref={ref} className={className} {...props}>
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement(child)) return child

          const delay = reducedMotion ? 0 : index * delayStep

          switch (animation) {
            case "slideIn":
              return (
                <SlideIn key={index} delay={delay} direction={direction}>
                  {child}
                </SlideIn>
              )
            case "scaleIn":
              return (
                <ScaleIn key={index} delay={delay}>
                  {child}
                </ScaleIn>
              )
            case "fadeIn":
            default:
              return (
                <FadeIn key={index} delay={delay}>
                  {child}
                </FadeIn>
              )
          }
        })}
      </div>
    )
  }
)
StaggeredAnimation.displayName = "StaggeredAnimation"

interface ResponsiveAnimationProps extends React.HTMLAttributes<HTMLDivElement> {
  mobileAnimation?: "slideIn" | "fadeIn"
  desktopAnimation?: "slideIn" | "fadeIn"
  children: React.ReactNode
}

export const ResponsiveAnimation = React.forwardRef<HTMLDivElement, ResponsiveAnimationProps>(
  ({ className, mobileAnimation, desktopAnimation, children, ...props }, ref) => {
    const [isMobile, setIsMobile] = React.useState(false)

    React.useEffect(() => {
      const checkMobile = () => {
        setIsMobile(window.innerWidth < 768)
      }

      checkMobile()
      window.addEventListener('resize', checkMobile)
      return () => window.removeEventListener('resize', checkMobile)
    }, [])

    const animationClass = getResponsiveAnimation(
      mobileAnimation || desktopAnimation || 'fadeIn',
      isMobile
    )

    return (
      <div
        ref={ref}
        className={cn(animationClass, className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
ResponsiveAnimation.displayName = "ResponsiveAnimation"