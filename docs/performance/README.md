# Performance Optimization Guide

This folder contains documentation and tools for maintaining peak application performance.

## Current Performance Status

### Bundle Analysis
- Shared JS: 101 kB
- Largest pages: Reports (361 kB), Dashboard (337 kB), Investments (324 kB)
- Target: Keep total First Load JS under 200 kB per page

### Optimizations Implemented
- ✅ Image optimization enabled (WebP/AVIF support)
- ✅ SWC minification enabled
- ✅ CSS optimization enabled
- ✅ Bundle analyzer script added (`npm run analyze`)

## Best Practices

### 1. Code Splitting
- Use dynamic imports for heavy components
- Lazy load charts and complex UI elements
- Split routes by feature

### 2. Bundle Optimization
- Tree shake unused dependencies
- Prefer lighter alternatives (e.g., lucide-react over heavy icon libraries)
- Monitor bundle size with `npm run analyze`

### 3. Image Optimization
- Use Next.js Image component for automatic optimization
- Serve WebP/AVIF formats
- Compress images appropriately

### 4. Rendering Performance
- Use React.memo for expensive components
- Implement virtualization for large lists
- Debounce expensive operations

### 5. Caching Strategies
- Implement service workers for static assets
- Use appropriate cache headers
- Leverage browser caching for repeated visits

### 6. Monitoring
- Regular bundle size checks
- Performance monitoring in production
- Lighthouse audits for Core Web Vitals

## Tools

### Bundle Analyzer
```bash
npm run analyze
```
Generates a visual bundle analysis report.

### Performance Monitoring
- Use browser DevTools for profiling
- Monitor Core Web Vitals
- Track bundle size trends

## Maintenance

- Run performance audits quarterly
- Update dependencies regularly
- Monitor for performance regressions in CI/CD