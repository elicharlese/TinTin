"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testUtils = exports.testSupabase = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const supabase_js_1 = require("@supabase/supabase-js");
// Load test environment variables
dotenv_1.default.config({ path: '.env.test' });
// Setup test database connection
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
exports.testSupabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
// Global test setup
beforeAll(async () => {
    // Clean up test data before running tests
    await cleanupTestData();
});
afterAll(async () => {
    // Clean up test data after running tests
    await cleanupTestData();
});
async function cleanupTestData() {
    // Clean up test records in reverse dependency order
    const tables = [
        'crypto_assets',
        'portfolio_snapshots',
        'recurring_transactions',
        'budget_categories',
        'budgets',
        'goals',
        'categories',
        'transactions',
        'accounts',
        'user_profiles'
    ];
    for (const table of tables) {
        await exports.testSupabase
            .from(table)
            .delete()
            .like('email', 'test%');
    }
}
// Test utilities
exports.testUtils = {
    createTestUser: async (email = 'test@example.com') => {
        const { data, error } = await exports.testSupabase.auth.signUp({
            email,
            password: 'testpassword123',
        });
        if (error)
            throw error;
        return data.user;
    },
    createTestAccount: async (userId, overrides = {}) => {
        const account = {
            user_id: userId,
            name: 'Test Checking',
            type: 'checking',
            balance: 1000.00,
            institution: 'Test Bank',
            ...overrides
        };
        const { data, error } = await exports.testSupabase
            .from('accounts')
            .insert(account)
            .select()
            .single();
        if (error)
            throw error;
        return data;
    },
    createTestTransaction: async (accountId, overrides = {}) => {
        const transaction = {
            account_id: accountId,
            amount: -50.00,
            description: 'Test Transaction',
            date: new Date().toISOString().split('T')[0],
            category: 'Food',
            ...overrides
        };
        const { data, error } = await exports.testSupabase
            .from('transactions')
            .insert(transaction)
            .select()
            .single();
        if (error)
            throw error;
        return data;
    },
    createTestCategory: async (userId, overrides = {}) => {
        const category = {
            user_id: userId,
            name: 'Test Category',
            type: 'expense',
            color: '#FF0000',
            ...overrides
        };
        const { data, error } = await exports.testSupabase
            .from('categories')
            .insert(category)
            .select()
            .single();
        if (error)
            throw error;
        return data;
    }
};
//# sourceMappingURL=setup.js.map