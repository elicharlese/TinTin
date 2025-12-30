#!/bin/bash

# Fix unescaped entities in JSX files

# alerts-page.tsx
sed -i '' 's/you'\''ve/you\'ve/g' components/alerts-page.tsx

# help-page.tsx
sed -i '' 's/"Add Transaction"/\"Add Transaction\"/g' components/help-page.tsx
sed -i '' 's/"Add/\"Add/g' components/help-page.tsx
sed -i '' 's/Transaction"/Transaction\"/g' components/help-page.tsx
sed -i '' 's/Settings \>/Settings \&gt;/g' components/help-page.tsx

# landing/pricing-section.tsx
sed -i '' 's/'\''s/\'s/g' components/landing/pricing-section.tsx

# landing/testimonials-section.tsx
sed -i '' 's/" /"/g' components/landing/testimonials-section.tsx
sed -i '' 's/ "/\"/g' components/landing/testimonials-section.tsx