-- Basic database tests using pgTAP
-- Install pgTAP extension first: CREATE EXTENSION pgtap;

-- Test user table structure
SELECT plan(10);

-- Test users table exists
SELECT has_table('public', 'users', 'users table should exist');

-- Test users table has required columns
SELECT has_column('public', 'users', 'id', 'users should have id column');
SELECT has_column('public', 'users', 'email', 'users should have email column');
SELECT has_column('public', 'users', 'created_at', 'users should have created_at column');

-- Test accounts table exists
SELECT has_table('public', 'accounts', 'accounts table should exist');

-- Test accounts table has required columns
SELECT has_column('public', 'accounts', 'name', 'accounts should have name column');
SELECT has_column('public', 'accounts', 'type', 'accounts should have type column');
SELECT has_column('public', 'accounts', 'balance', 'accounts should have balance column');
SELECT has_column('public', 'accounts', 'user_id', 'accounts should have user_id column');

-- Test RLS is enabled on critical tables
SELECT row_security_is_enabled('public', 'users', 'RLS should be enabled on users table');
SELECT row_security_is_enabled('public', 'accounts', 'RLS should be enabled on accounts table');

SELECT * FROM finish();