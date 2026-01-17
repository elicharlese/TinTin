# Supabase Types

This directory contains generated TypeScript types for your Supabase database schema.

## Generating Types

To generate types from your database schema, run:

```bash
supabase gen types typescript --local > types/supabase.ts
```

This will create a `supabase.ts` file with all your database types that you can import and use in your application.

## Usage

```typescript
import { Database } from '../types/supabase'

type User = Database['public']['Tables']['users']['Row']
type InsertUser = Database['public']['Tables']['users']['Insert']
```

## Note

Types should be regenerated whenever you make changes to your database schema through migrations.