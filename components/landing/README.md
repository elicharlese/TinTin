# Landing Page Components

This directory contains all components related to the TinTin landing page. These components are optimized for performance, SEO, and user experience.

## Components

### `landing-page.tsx`
Main landing page component that orchestrates all landing page sections.

### `hero-section.tsx`
Hero section with value proposition, CTAs, and demo access.

### `features-section.tsx`
Features showcase with icons and descriptions highlighting TinTin's capabilities.

### `testimonials-section.tsx`
Customer testimonials with ratings and user information.

### `pricing-section.tsx`
Pricing table with Free, Pro, and Enterprise tiers.

### `faq-section.tsx`
Frequently asked questions with accordion-style answers.

### `cta-section.tsx`
Call-to-action section encouraging user sign-up.

### `landing-footer.tsx`
Footer with navigation links and company information.

## Usage

```tsx
import LandingPage from '@/components/landing/landing-page'

export default function WelcomePage() {
  return <LandingPage />
}
```

## Design Principles

- **Responsive**: All components are mobile-first and responsive
- **Accessible**: Proper ARIA labels and semantic HTML
- **Performance**: Optimized for Core Web Vitals
- **SEO**: Structured data and meta tags
- **Conversion**: Clear CTAs and user flow

## Styling

Components use Tailwind CSS with the project's design system tokens. All styling is consistent with the main application theme.
