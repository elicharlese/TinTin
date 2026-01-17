-- Add ads and customers tables for corporate features
-- Migration: 007_ads_customers_tables.sql

-- Create ads table
CREATE TABLE public.ads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ad_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  campaign_name TEXT NOT NULL,
  budget DECIMAL(15,2) NOT NULL,
  currency TEXT DEFAULT 'USD' CHECK (length(currency) = 3),
  status TEXT NOT NULL CHECK (status IN ('Draft', 'Pending Approval', 'Active', 'Paused', 'Completed')),
  targeting_categories UUID[] DEFAULT '{}',
  owner_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create customers table
CREATE TABLE public.customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  status TEXT NOT NULL CHECK (status IN ('Prospect', 'Active', 'Inactive', 'Churned')),
  signup_date TIMESTAMP WITH TIME ZONE NOT NULL,
  last_activity TIMESTAMP WITH TIME ZONE,
  wallet_address TEXT,
  associated_family_id UUID REFERENCES public.family_groups(id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_ads_owner_id ON public.ads(owner_id);
CREATE INDEX idx_ads_status ON public.ads(status);
CREATE INDEX idx_ads_campaign_name ON public.ads(campaign_name);
CREATE INDEX idx_ads_created_at ON public.ads(created_at);

CREATE INDEX idx_customers_user_id ON public.customers(user_id);
CREATE INDEX idx_customers_status ON public.customers(status);
CREATE INDEX idx_customers_email ON public.customers(email);
CREATE INDEX idx_customers_wallet_address ON public.customers(wallet_address);
CREATE INDEX idx_customers_associated_family_id ON public.customers(associated_family_id);
CREATE INDEX idx_customers_signup_date ON public.customers(signup_date);

-- Enable RLS
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- RLS policies for ads (role-based access)
CREATE POLICY "Users can view ads they own" ON public.ads FOR SELECT USING (auth.uid() = owner_id);
CREATE POLICY "Users can manage ads they own" ON public.ads FOR ALL USING (auth.uid() = owner_id);
-- Admin policy (assuming admin role exists)
CREATE POLICY "Admins can manage all ads" ON public.ads FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND plan = 'Admin'
  )
);

-- RLS policies for customers (role-based access)
CREATE POLICY "Users can view customers they manage" ON public.customers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage customers they manage" ON public.customers FOR ALL USING (auth.uid() = user_id);
-- Admin policy
CREATE POLICY "Admins can manage all customers" ON public.customers FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND plan = 'Admin'
  )
);

-- Add triggers for updated_at
CREATE TRIGGER handle_ads_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_customers_updated_at BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Add audit triggers
CREATE TRIGGER audit_ads AFTER INSERT OR UPDATE OR DELETE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();
CREATE TRIGGER audit_customers AFTER INSERT OR UPDATE OR DELETE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.audit_trigger();