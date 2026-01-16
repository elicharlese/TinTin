import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// Animation configuration types
export interface AnimationConfig {
  duration?: string
  delay?: string
  easing?: string
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse'
  fillMode?: 'none' | 'forwards' | 'backwards' | 'both'
  iterationCount?: number | 'infinite'
}

export interface TransitionConfig {
  property?: string
  duration?: string
  delay?: string
  easing?: string
}

// Utility to create animation classes with configuration
export function createAnimation(
  animationName: string,
  config: AnimationConfig = {}
): string {
  const {
    duration = '300ms',
    delay = '0ms',
    easing = 'ease-out',
    direction = 'normal',
    fillMode = 'none',
    iterationCount = 1,
  } = config

  return `${animationName} ${duration} ${easing} ${delay} ${iterationCount} ${direction} ${fillMode}`.trim()
}

// Utility to create transition classes
export function createTransition(
  config: TransitionConfig = {}
): string {
  const {
    property = 'all',
    duration = '300ms',
    delay = '0ms',
    easing = 'ease-out',
  } = config

  return `${property} ${duration} ${easing} ${delay}`.trim()
}

// Animation presets
export const animations = {
  // Loading states
  loading: {
    spin: 'animate-spin',
    pulse: 'animate-pulse',
    shimmer: 'animate-shimmer',
    wave: 'animate-wave',
  },

  // Breathing effects
  breathing: {
    breathe: 'animate-breathe',
    pulseGentle: 'animate-pulse-gentle',
  },

  // Sliding transitions
  slide: {
    inLeft: 'animate-slide-in-left',
    inRight: 'animate-slide-in-right',
    inUp: 'animate-slide-in-up',
    inDown: 'animate-slide-in-down',
    outLeft: 'animate-slide-out-left',
    outRight: 'animate-slide-out-right',
  },

  // Icon rotations
  rotate: {
    spinSlow: 'animate-spin-slow',
    spinReverse: 'animate-spin-reverse',
    rotate90: 'animate-rotate-90',
    rotate180: 'animate-rotate-180',
  },

  // Emotional feedback
  feedback: {
    shake: 'animate-shake',
    bounceIn: 'animate-bounce-in',
    successPulse: 'animate-success-pulse',
  },

  // Fade transitions
  fade: {
    in: 'animate-fade-in',
    out: 'animate-fade-out',
  },

  // Scale transitions
  scale: {
    in: 'animate-scale-in',
    out: 'animate-scale-out',
  },
} as const

// Transition presets
export const transitions = {
  fast: 'transition-all duration-fast',
  normal: 'transition-all duration-normal',
  slow: 'transition-all duration-slow',
  colors: 'transition-colors duration-normal',
  opacity: 'transition-opacity duration-normal',
  transform: 'transition-transform duration-normal',
  shadow: 'transition-shadow duration-normal',
} as const

// Utility to combine animation classes with conditional logic
export function cnAnimations(
  baseClasses: ClassValue,
  animationClasses: ClassValue,
  condition: boolean = true
): string {
  return clsx(
    baseClasses,
    condition && animationClasses
  )
}

// Hook for reduced motion support
export function useReducedMotion(): boolean {
  if (typeof window === 'undefined') return false

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  return mediaQuery.matches
}

// Animation variants for different screen sizes
export const responsiveAnimations = {
  mobile: {
    slideIn: 'animate-slide-in-up md:animate-slide-in-left',
    fadeIn: 'animate-fade-in',
  },
  desktop: {
    slideIn: 'animate-slide-in-left',
    fadeIn: 'animate-fade-in',
  },
} as const

// Utility to get animation class based on screen size
export function getResponsiveAnimation(
  animation: keyof typeof responsiveAnimations.mobile,
  isMobile: boolean = false
): string {
  return isMobile
    ? responsiveAnimations.mobile[animation]
    : responsiveAnimations.desktop[animation]
}