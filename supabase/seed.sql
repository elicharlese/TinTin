-- Seed data for initial categories and demo content
-- This file is run after migrations to populate initial data

-- Insert default categories for income
INSERT INTO public.categories (name, color, type, user_id) VALUES
('Salary', '#10b981', 'income', (SELECT id FROM public.users LIMIT 1)),
('Freelance', '#3b82f6', 'income', (SELECT id FROM public.users LIMIT 1)),
('Investments', '#8b5cf6', 'income', (SELECT id FROM public.users LIMIT 1)),
('Business', '#f59e0b', 'income', (SELECT id FROM public.users LIMIT 1)),
('Other Income', '#6b7280', 'income', (SELECT id FROM public.users LIMIT 1));

-- Insert default categories for expenses
INSERT INTO public.categories (name, color, type, user_id) VALUES
('Food & Dining', '#ef4444', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Transportation', '#f97316', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Shopping', '#ec4899', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Entertainment', '#8b5cf6', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Bills & Utilities', '#06b6d4', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Healthcare', '#10b981', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Education', '#3b82f6', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Travel', '#f59e0b', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Home & Garden', '#84cc16', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Insurance', '#6366f1', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Taxes', '#dc2626', 'expense', (SELECT id FROM public.users LIMIT 1)),
('Other Expenses', '#6b7280', 'expense', (SELECT id FROM public.users LIMIT 1));

-- Insert default tags
INSERT INTO public.tags (name, color, user_id) VALUES
('Recurring', '#10b981', (SELECT id FROM public.users LIMIT 1)),
('One-time', '#3b82f6', (SELECT id FROM public.users LIMIT 1)),
('Business', '#8b5cf6', (SELECT id FROM public.users LIMIT 1)),
('Personal', '#f59e0b', (SELECT id FROM public.users LIMIT 1)),
('Tax Deductible', '#ef4444', (SELECT id FROM public.users LIMIT 1));

-- Insert demo accounts (only if no accounts exist)
INSERT INTO public.accounts (name, type, balance, color, user_id)
SELECT 'Main Checking', 'checking', 5000.00, '#10b981', u.id
FROM public.users u
WHERE NOT EXISTS (SELECT 1 FROM public.accounts WHERE user_id = u.id);

INSERT INTO public.accounts (name, type, balance, color, user_id)
SELECT 'Savings', 'savings', 15000.00, '#3b82f6', u.id
FROM public.users u
WHERE NOT EXISTS (SELECT 1 FROM public.accounts a WHERE a.user_id = u.id AND a.type = 'savings');

INSERT INTO public.accounts (name, type, balance, color, user_id)
SELECT 'Credit Card', 'credit', -500.00, '#ef4444', u.id
FROM public.users u
WHERE NOT EXISTS (SELECT 1 FROM public.accounts a WHERE a.user_id = u.id AND a.type = 'credit');

-- Insert demo transactions (only if no transactions exist)
INSERT INTO public.transactions (description, amount, date, account_id, category_id, user_id, notes)
SELECT
  'Monthly Salary',
  3500.00,
  CURRENT_DATE - INTERVAL '30 days',
  a.id,
  c.id,
  u.id,
  'Regular monthly paycheck'
FROM public.users u
CROSS JOIN public.accounts a
CROSS JOIN public.categories c
WHERE a.user_id = u.id
  AND a.type = 'checking'
  AND c.name = 'Salary'
  AND c.user_id = u.id
  AND NOT EXISTS (SELECT 1 FROM public.transactions WHERE user_id = u.id)
LIMIT 1;

INSERT INTO public.transactions (description, amount, date, account_id, category_id, user_id, notes)
SELECT
  'Grocery Shopping',
  -125.50,
  CURRENT_DATE - INTERVAL '7 days',
  a.id,
  c.id,
  u.id,
  'Weekly groceries at Whole Foods'
FROM public.users u
CROSS JOIN public.accounts a
CROSS JOIN public.categories c
WHERE a.user_id = u.id
  AND a.type = 'checking'
  AND c.name = 'Food & Dining'
  AND c.user_id = u.id
LIMIT 1;

INSERT INTO public.transactions (description, amount, date, account_id, category_id, user_id, notes)
SELECT
  'Electric Bill',
  -89.99,
  CURRENT_DATE - INTERVAL '15 days',
  a.id,
  c.id,
  u.id,
  'Monthly electricity bill'
FROM public.users u
CROSS JOIN public.accounts a
CROSS JOIN public.categories c
WHERE a.user_id = u.id
  AND a.type = 'checking'
  AND c.name = 'Bills & Utilities'
  AND c.user_id = u.id
LIMIT 1;

-- Insert demo budget
INSERT INTO public.budgets (name, amount, period, category_ids, start_date, user_id)
SELECT
  'Monthly Budget',
  2000.00,
  'monthly',
  ARRAY[c.id],
  DATE_TRUNC('month', CURRENT_DATE),
  u.id
FROM public.users u
CROSS JOIN public.categories c
WHERE c.name = 'Food & Dining'
  AND c.user_id = u.id
  AND NOT EXISTS (SELECT 1 FROM public.budgets WHERE user_id = u.id)
LIMIT 1;

-- Insert demo goal
INSERT INTO public.goals (name, description, target_amount, current_amount, target_date, user_id)
SELECT
  'Emergency Fund',
  'Build a 6-month emergency fund',
  18000.00,
  15000.00,
  CURRENT_DATE + INTERVAL '6 months',
  u.id
FROM public.users u
WHERE NOT EXISTS (SELECT 1 FROM public.goals WHERE user_id = u.id);