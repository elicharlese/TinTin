-- Add corporate_accounts table for business account management
-- Migration: 008_corporate_accounts_table.sql

-- Create corporate_accounts table
CREATE TABLE public.corporate_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Active', 'Inactive', 'Closed')),
  assigned_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  wallet_address TEXT,
  phone TEXT,
  company TEXT,
  notes TEXT,
  todos JSONB DEFAULT '[]'::jsonb, -- Store todo progress indicators
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_corporate_accounts_assigned_user_id ON public.corporate_accounts(assigned_user_id);
CREATE INDEX idx_corporate_accounts_status ON public.corporate_accounts(status);
CREATE INDEX idx_corporate_accounts_email ON public.corporate_accounts(email);
CREATE INDEX idx_corporate_accounts_wallet_address ON public.corporate_accounts(wallet_address);
CREATE INDEX idx_corporate_accounts_created_at ON public.corporate_accounts(created_at);

-- Enable RLS
ALTER TABLE public.corporate_accounts ENABLE ROW LEVEL SECURITY;

-- RLS policies for corporate accounts (role-based access)
CREATE POLICY "Users can view accounts assigned to them" ON public.corporate_accounts FOR SELECT USING (
  auth.uid() = assigned_user_id OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND (plan = 'Admin' OR plan = 'Corporate')
  )
);

CREATE POLICY "Users can manage accounts assigned to them" ON public.corporate_accounts FOR ALL USING (
  auth.uid() = assigned_user_id OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND (plan = 'Admin' OR plan = 'Corporate')
  )
);

-- Add triggers for updated_at
CREATE TRIGGER handle_corporate_accounts_updated_at BEFORE UPDATE ON public.corporate_accounts FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Add audit triggers
CREATE TRIGGER audit_corporate_accounts AFTER INSERT OR UPDATE OR DELETE ON public.corporate_accounts FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();