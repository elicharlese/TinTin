export declare const testSupabase: import("@supabase/supabase-js").SupabaseClient<any, "public", any>;
export declare const testUtils: {
    createTestUser: (email?: string) => Promise<import("@supabase/supabase-js").AuthUser | null>;
    createTestAccount: (userId: string, overrides?: {}) => Promise<any>;
    createTestTransaction: (accountId: string, overrides?: {}) => Promise<any>;
    createTestCategory: (userId: string, overrides?: {}) => Promise<any>;
};
//# sourceMappingURL=setup.d.ts.map