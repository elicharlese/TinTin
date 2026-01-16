# 8-Bit Style Animations

This document outlines the guidelines and implementation details for 8-bit style animations used throughout the TinTin application across web, mobile, and desktop platforms.

## Overview

8-bit animations bring a retro gaming aesthetic to our application icons, creating an engaging and nostalgic user experience. These animations follow classic pixel art principles while maintaining modern performance standards.

## Design Principles

### Pixel Art Creation
- **Tools**: Use Aseprite, Pixel Art Studio, or similar pixel art editors
- **Canvas Size**: 16x16, 24x24, or 32x32 pixels for icons
- **Grid**: Always work on a pixel grid to maintain crisp edges
- **Anti-aliasing**: Avoid anti-aliasing; maintain hard pixel edges

### Color Palette
- **NES-Inspired**: Use a limited 64-color palette
- **Primary Colors**:
  - Background: #000000 (transparent for overlays)
  - Primary: #FFFFFF, #FF0000, #00FF00, #0000FF
  - Accent: #FFFF00, #FF00FF, #00FFFF, #FFA500
- **Dithering**: Use ordered dithering for gradients when necessary

### Animation Specifications

#### Frame Rates
- **Idle State**: 8-12 FPS for subtle movement
- **Hover/Active**: 12-15 FPS for responsive feel
- **Loading/Progress**: 15-20 FPS for smooth transitions

#### Animation Loops
- **Idle**: Continuous loop with 4-8 frames
- **Hover**: Trigger on mouse/touch enter, 2-4 frame cycle
- **Active**: Trigger on press/tap, 2-6 frame cycle
- **Success/Error**: One-shot animations, 4-8 frames

#### Timing
- **Frame Duration**: 80-125ms per frame
- **Loop Duration**: 500-1000ms for smooth retro feel
- **Easing**: Linear or step-based for pixel-perfect movement

## Implementation Guidelines

### Cross-Platform Compatibility

#### Shared Animation Library
Use CSS-based animations where possible, with platform-specific fallbacks:

```typescript
// Shared animation utilities
export const pixelAnimations = {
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
};
```

### Web Implementation (React/Vite)

#### CSS Keyframes
```css
@keyframes pixel-bounce {
  0%, 100% { transform: translateY(0); }
  25% { transform: translateY(-2px); }
  50% { transform: translateY(0); }
  75% { transform: translateY(-1px); }
}

.pixel-icon {
  image-rendering: pixelated;
  image-rendering: -moz-crisp-edges;
  image-rendering: crisp-edges;
  animation: pixel-bounce 800ms steps(4, end) infinite;
}
```

#### React Component
```tsx
import React from 'react';
import { pixelAnimations } from '@tintin/shared-lib';

interface PixelIconProps {
  src: string;
  state: 'idle' | 'hover' | 'active';
  size: number;
}

export const PixelIcon: React.FC<PixelIconProps> = ({ src, state, size }) => {
  const animation = pixelAnimations[state];

  return (
    <img
      src={src}
      alt="pixel icon"
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
        animation: `${animation.duration} ${animation.timing} ${animation.iteration}`,
      }}
    />
  );
};
```

### Mobile Implementation (React Native)

#### Animated API
```tsx
import React, { useEffect, useRef } from 'react';
import { Animated, Image } from 'react-native';
import { pixelAnimations } from '@tintin/shared-lib';

interface PixelIconProps {
  source: any;
  state: 'idle' | 'hover' | 'active';
  size: number;
}

export const PixelIcon: React.FC<PixelIconProps> = ({ source, state, size }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = pixelAnimations[state];
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: parseInt(animation.duration),
        useNativeDriver: true,
      })
    ).start();
  }, [state]);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -2, 0, -1, 0],
  });

  return (
    <Animated.Image
      source={source}
      style={{
        width: size,
        height: size,
        transform: [{ translateY }],
      }}
      resizeMode="nearest" // Pixel-perfect scaling
    />
  );
};
```

### Desktop Implementation (Electron)

#### CSS-in-JS with Electron
```tsx
import React from 'react';
import styled, { keyframes } from 'styled-components';

const pixelBounce = keyframes`
  0%, 100% { transform: translateY(0); }
  25% { transform: translateY(-2px); }
  50% { transform: translateY(0); }
  75% { transform: translateY(-1px); }
`;

const PixelIcon = styled.img<{ state: string }>`
  width: ${props => props.size || 24}px;
  height: ${props => props.size || 24}px;
  image-rendering: pixelated;
  image-rendering: -moz-crisp-edges;
  image-rendering: crisp-edges;

  ${props => {
    switch (props.state) {
      case 'idle':
        return `animation: ${pixelBounce} 800ms steps(4, end) infinite;`;
      case 'hover':
        return `animation: ${pixelBounce} 400ms steps(2, end) infinite;`;
      case 'active':
        return `animation: ${pixelBounce} 200ms steps(3, end);`;
      default:
        return '';
    }
  }}
`;

export default PixelIcon;
```

## Integration Best Practices

### Component Usage
```tsx
// Consistent usage across platforms
<PixelIcon
  src={require('./assets/icon.png')}
  state="idle"
  size={24}
/>
```

### State Management
- Use React state or context to manage icon states
- Trigger animations based on user interactions
- Ensure smooth transitions between states

### Performance Optimization
- Use `image-rendering: pixelated` for crisp pixels
- Limit animation frame counts
- Use CSS transforms for hardware acceleration
- Avoid large sprite sheets; use individual frames

## Testing Guidelines

### Visual Fidelity
- **Pixel Perfect**: Verify no blurring or anti-aliasing
- **Color Accuracy**: Ensure palette matches design specs
- **Frame Alignment**: Check animation frames align correctly

### Performance Testing
- **Frame Rate**: Monitor actual FPS in dev tools
- **Memory Usage**: Check for memory leaks in long-running animations
- **Battery Impact**: Test on mobile devices for power consumption

### Cross-Platform Testing
- **Web**: Test in Chrome, Firefox, Safari, Edge
- **Mobile**: Test on iOS and Android devices
- **Desktop**: Test on Windows, macOS, Linux

### Accessibility
- **Motion Preferences**: Respect `prefers-reduced-motion`
- **Alternative Text**: Provide meaningful alt text
- **Keyboard Navigation**: Ensure animations don't interfere with keyboard navigation

### Code Examples

#### Web Implementation Test
```typescript
// Test pixel icon states
const testPixelIcon = () => {
  const icon = document.querySelector('.pixel-icon');

  // Test hover state
  icon.dispatchEvent(new MouseEvent('mouseenter'));
  expect(icon.style.animation).toContain('400ms');

  // Test active state
  icon.dispatchEvent(new MouseEvent('mousedown'));
  expect(icon.style.animation).toContain('200ms');
};
```

#### React Native Test
```typescript
import { render, fireEvent } from '@testing-library/react-native';

const testPixelIcon = () => {
  const { getByLabelText } = render(<PixelIcon src="test.png" state="idle" />);

  const icon = getByLabelText('pixel icon');

  // Test press interactions
  fireEvent(icon, 'pressIn');
  // Verify animation state changes
};
```

#### Electron Test
```javascript
// Test custom element
const testElectronPixelIcon = () => {
  const icon = document.createElement('electron-pixel-icon');
  icon.setAttribute('src', 'test.png');
  icon.setAttribute('state', 'hover');

  document.body.appendChild(icon);

  // Test attribute changes trigger re-render
  expect(icon.shadowRoot.querySelector('img').className).toBe('hover');
};
```

### Performance Benchmarks
- **Web**: Target 60 FPS, monitor with Chrome DevTools
- **Mobile**: Target 30-60 FPS, monitor with Flipper
- **Desktop**: Target 60 FPS, monitor with Electron DevTools

### Compatibility Matrix
| Feature | Web | Mobile | Desktop |
|---------|-----|--------|---------|
| CSS Animations | ✅ | ❌ | ✅ |
| React Animated | ❌ | ✅ | ❌ |
| Custom Elements | ❌ | ❌ | ✅ |
| Touch Events | ❌ | ✅ | ❌ |
| Mouse Events | ✅ | ❌ | ✅ |

## Asset Organization

### File Structure
```
assets/
  icons/
    8bit/
      dashboard-idle.png
      dashboard-hover.png
      dashboard-active.png
      transactions-idle.gif
      transactions-hover.gif
```

### Naming Convention
- `{component}-{state}.{extension}`
- Use PNG for static frames, GIF for simple animations
- Consider sprite sheets for complex animations

## Tools and Resources

### Creation Tools
- **Aseprite**: Professional pixel art editor
- **Pixel Art Studio**: Free alternative
- **Piskel**: Web-based pixel editor

### Color Resources
- **NES Color Palette**: Predefined 64-color palette
- **Coolors**: Generate retro color schemes
- **Lospec**: Pixel art color palette database

### Animation Libraries
- **React Spring**: Physics-based animations
- **Framer Motion**: Declarative animations
- **React Native Reanimated**: High-performance animations

This system ensures consistent, performant 8-bit animations across all platforms while maintaining the retro aesthetic that defines our brand.