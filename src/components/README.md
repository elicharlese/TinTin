# Components

This directory contains all React components for the TinTin application, organized by purpose and functionality.

## Directory Structure

```
src/components/
├── pages/           # Page-level components (route handlers)
├── kanban/          # Kanban board components and drag-drop logic
├── charts/          # Chart and visualization components
├── forms/           # Form components, dialogs, and modals
├── layout/          # Layout, navigation, and structural components
├── features/        # Feature-specific components organized by domain
│   ├── job-tracking/
│   ├── wallet/
│   ├── crypto/
│   ├── family/
│   ├── budget/
│   ├── alerts/
│   └── integrations/
├── landing/         # Landing page specific components
├── ui/             # Reusable UI components (shadcn/ui)
└── README.md       # This file
```

## Organization Principles

### 1. **pages/** - Page Components
- Components that serve as page/route handlers
- Typically wrap feature components with AppLayout
- Named with `Page` suffix (e.g., `DashboardPage`, `TransactionsPage`)

### 2. **kanban/** - Kanban Boards
- Drag-and-drop board implementations
- Reusable kanban logic and components
- Board-specific card components

### 3. **charts/** - Data Visualization
- Chart components using various charting libraries
- Data transformation utilities for charts
- Chart-specific UI components

### 4. **forms/** - Form Components
- Dialog and modal components
- Form validation logic
- Complex form layouts

### 5. **layout/** - Layout & Navigation
- Sidebar, header, footer components
- Navigation menus and breadcrumbs
- Layout containers and structural elements

### 6. **features/** - Feature-Specific Components
- Organized by business domain/feature area
- Feature-specific logic and UI components
- May contain subdirectories for complex features

### 7. **ui/** - Reusable UI Components
- Base UI components from shadcn/ui
- Custom UI primitives
- Design system components

## Naming Conventions

- **Components**: PascalCase (e.g., `UserProfile`, `TransactionList`)
- **Files**: kebab-case (e.g., `user-profile.tsx`, `transaction-list.tsx`)
- **Directories**: kebab-case (e.g., `job-tracking/`, `user-management/`)
- **Index files**: `index.ts` for clean imports

## Import Patterns

### Clean Imports (Recommended)
```typescript
import { DashboardPage, TransactionsPage } from '@/components/pages'
import { KanbanBoard } from '@/components/kanban'
import { Button, Input } from '@/components/ui'
```

### Direct Imports (When needed)
```typescript
import DashboardPage from '@/components/pages/dashboard-page'
import KanbanBoard from '@/components/kanban/kanban-board'
```

## Best Practices

1. **Single Responsibility**: Each component should have one clear purpose
2. **Composition over Inheritance**: Use composition patterns
3. **Props Interface**: Define clear TypeScript interfaces for props
4. **Default Exports**: Use default exports for page components
5. **Named Exports**: Use named exports for reusable components
6. **Index Files**: Provide clean import paths via index files
7. **Feature Colocation**: Keep related components together in feature folders

## Adding New Components

1. Determine the appropriate directory based on the component's purpose
2. Follow naming conventions
3. Add TypeScript interfaces for props
4. Update relevant index files
5. Add proper imports/exports
6. Update this README if adding new directories

## Performance Considerations

- Use React.memo for expensive components
- Implement proper key props for lists
- Consider lazy loading for large components
- Use proper dependency arrays in useEffect hooks
- Optimize re-renders with useCallback/useMemo when appropriate