// Shared 8-bit animation utilities for cross-platform compatibility

export interface PixelAnimationConfig {
  duration: string;
  timing: string;
  iteration: string;
}

export const pixelAnimations: Record<string, PixelAnimationConfig> = {
  idle: {
    duration: '800ms',
    timing: 'steps(4, end)',
    iteration: 'infinite',
  },
  hover: {
    duration: '400ms',
    timing: 'steps(2, end)',
    iteration: 'infinite',
  },
  active: {
    duration: '200ms',
    timing: 'steps(3, end)',
    iteration: '1',
  },
  loading: {
    duration: '600ms',
    timing: 'steps(6, end)',
    iteration: 'infinite',
  },
  success: {
    duration: '400ms',
    timing: 'steps(4, end)',
    iteration: '1',
  },
  error: {
    duration: '500ms',
    timing: 'steps(5, end)',
    iteration: '1',
  },
};

// NES-inspired color palette (64 colors)
export const nesPalette = {
  black: '#000000',
  white: '#FFFFFF',
  red: '#FF0000',
  cyan: '#00FFFF',
  purple: '#FF00FF',
  green: '#00FF00',
  blue: '#0000FF',
  yellow: '#FFFF00',
  orange: '#FFA500',
  brown: '#8B4513',
  lightRed: '#FF6B6B',
  darkGrey: '#2F2F2F',
  grey: '#7F7F7F',
  lightGreen: '#6BFF6B',
  lightBlue: '#6B6BFF',
  lightGrey: '#BFBFBF',
} as const;

// Animation keyframes for CSS-in-JS
export const pixelKeyframes = {
  bounce: `
    0%, 100% { transform: translateY(0); }
    25% { transform: translateY(-2px); }
    50% { transform: translateY(0); }
    75% { transform: translateY(-1px); }
  `,
  spin: `
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  `,
  blink: `
    0%, 50% { opacity: 1; }
    51%, 100% { opacity: 0; }
  `,
  wiggle: `
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(-3deg); }
    75% { transform: rotate(3deg); }
  `,
};

// Utility functions for animation states
export const getAnimationState = (
  isHovered: boolean,
  isActive: boolean,
  isLoading: boolean,
  hasError: boolean,
  isSuccess: boolean
): string => {
  if (isLoading) return 'loading';
  if (hasError) return 'error';
  if (isSuccess) return 'success';
  if (isActive) return 'active';
  if (isHovered) return 'hover';
  return 'idle';
};

// Frame rate utilities
export const frameRates = {
  idle: 10, // FPS
  hover: 15,
  active: 20,
  loading: 12,
} as const;

// Calculate frame duration from FPS
export const getFrameDuration = (fps: number): number => 1000 / fps;

// Pixel-perfect scaling utility
export const getPixelSize = (baseSize: number, scale: number = 1): number => {
  return Math.round(baseSize * scale);
};

// Animation performance utilities
export const shouldReduceMotion = (): boolean => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
};