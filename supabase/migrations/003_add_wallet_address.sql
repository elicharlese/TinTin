-- Add wallet address field to users table
-- Migration: 003_add_wallet_address.sql

ALTER TABLE public.users
ADD COLUMN wallet_address TEXT UNIQUE,
ADD COLUMN name TEXT,
ADD COLUMN plan TEXT DEFAULT 'Free',
ADD COLUMN last_login TIMESTAMP WITH TIME ZONE,
ADD COLUMN has_onboarded BOOLEAN DEFAULT false,
ADD COLUMN profile_complete_percentage INTEGER DEFAULT 0;

-- Update the handle_new_user function to include wallet address if provided
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create index for wallet address lookups
CREATE INDEX idx_users_wallet_address ON public.users(wallet_address);

-- Update RLS policy to allow wallet-based authentication (fixed security issue)
-- Remove the insecure policy that allowed viewing any user with wallet_address
DROP POLICY IF EXISTS "Users can view own profile by wallet" ON public.users;
-- Keep only the secure policy for own profile access
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
-- Note: Add wallet-based policies only when implementing wallet authentication properly