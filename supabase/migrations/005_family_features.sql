-- Add family relationship enum
CREATE TYPE family_relationship AS ENUM (
  'SPOUSE',
  'CHILD',
  'PARENT',
  'SIBLING',
  'GRANDPARENT',
  'GRANDCHILD',
  'AUNT_UNCLE',
  'NIECE_NEPHEW',
  'COUSIN',
  'IN_LAW',
  'OTHER'
);

-- Create family_groups table
CREATE TABLE public.family_groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create family_members table
CREATE TABLE public.family_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  date_of_birth TIMESTAMP WITH TIME ZONE,
  relationship family_relationship NOT NULL,
  tags TEXT[] DEFAULT '{}',
  profile_image TEXT,
  group_id UUID REFERENCES public.family_groups(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add family_member_id to transactions table
ALTER TABLE public.transactions
ADD COLUMN family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL;

-- Add family_member_id to budgets table
ALTER TABLE public.budgets
ADD COLUMN family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL;

-- Add family_member_id to goals table
ALTER TABLE public.goals
ADD COLUMN family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL;

-- Create indexes for better performance
CREATE INDEX idx_family_groups_user_id ON public.family_groups(user_id);
CREATE INDEX idx_family_members_user_id ON public.family_members(user_id);
CREATE INDEX idx_family_members_group_id ON public.family_members(group_id);
CREATE INDEX idx_transactions_family_member_id ON public.transactions(family_member_id);
CREATE INDEX idx_budgets_family_member_id ON public.budgets(family_member_id);
CREATE INDEX idx_goals_family_member_id ON public.goals(family_member_id);

-- Enable Row Level Security
ALTER TABLE public.family_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage own family groups" ON public.family_groups FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own family members" ON public.family_members FOR ALL USING (auth.uid() = user_id);

-- Create unique constraints
ALTER TABLE public.family_groups ADD CONSTRAINT unique_user_group_name UNIQUE (user_id, name);
ALTER TABLE public.family_members ADD CONSTRAINT unique_user_member_name UNIQUE (user_id, name);

-- Create triggers for updated_at
CREATE TRIGGER handle_family_groups_updated_at BEFORE UPDATE ON public.family_groups FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER handle_family_members_updated_at BEFORE UPDATE ON public.family_members FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();