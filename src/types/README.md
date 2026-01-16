# TypeScript Type Definitions

This directory contains TypeScript type definitions for the TinTin application.

## Files

### `landing.ts`
Type definitions for landing page components and configurations.

## Usage

```tsx
import type { FeatureCardProps, TestimonialCardProps } from '@/types/landing'

const feature: FeatureCardProps = {
  icon: <Icon />,
  title: "Feature Title",
  description: "Feature description"
}
```

## Best Practices

- Use interfaces for object shapes
- Use type aliases for unions and primitives
- Export types explicitly
- Keep types close to their usage
- Use generic types for reusable components

## Adding New Types

1. Create new `.ts` files for each domain
2. Use descriptive names
3. Export all types explicitly
4. Document complex types with JSDoc comments
