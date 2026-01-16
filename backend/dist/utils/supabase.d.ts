import type { Database } from '@/types/supabase';
/**
 * Supabase client for server-side operations with service role key
 * This client bypasses RLS and has full access to the database
 */
export declare const supabaseAdmin: import("@supabase/supabase-js").SupabaseClient<Database, "public", any>;
/**
 * Supabase client for client-side operations with anon key
 * This client respects RLS policies
 */
export declare const supabase: import("@supabase/supabase-js").SupabaseClient<Database, "public", any>;
/**
 * Get a Supabase client with a user's JWT token
 * Used for server-side operations that need to respect RLS
 */
export declare function getSupabaseUser(accessToken: string): import("@supabase/supabase-js").SupabaseClient<Database, "public", any>;
export * from '@supabase/supabase-js';
//# sourceMappingURL=supabase.d.ts.map