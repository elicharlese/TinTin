# Utility Functions

This directory contains reusable utility functions for the TinTin application.

## Files

### `env.ts`
Environment variable handling utilities with fallbacks and validation.

## Usage

```tsx
import { getEnvVar, isEnvConfigured } from '@/lib/utils/env'

const apiKey = getEnvVar('API_KEY', 'default-key')
const isConfigured = isEnvConfigured()
```

## Best Practices

- Keep utilities pure and side-effect free
- Use TypeScript for type safety
- Add JSDoc comments for complex functions
- Test utilities thoroughly
- Group related utilities in the same file

## Adding New Utilities

1. Create focused utility files for each domain
2. Export functions explicitly
3. Use descriptive function names
4. Handle edge cases gracefully
5. Document expected inputs and outputs
