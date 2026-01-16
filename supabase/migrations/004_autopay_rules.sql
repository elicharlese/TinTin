CREATE TABLE public.autopay_rules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(15,2) NOT NULL,
  account_id UUID REFERENCES public.accounts(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly', 'custom')),
  custom_days INTEGER,
  next_date DATE NOT NULL,
  end_date DATE,
  last_processed DATE,
  is_active BOOLEAN DEFAULT true,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_autopay_rules_user_id ON public.autopay_rules(user_id);
CREATE INDEX idx_autopay_rules_next_date ON public.autopay_rules(next_date);
CREATE INDEX idx_autopay_rules_is_active ON public.autopay_rules(is_active);

ALTER TABLE public.autopay_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own autopay rules" ON public.autopay_rules FOR ALL USING (auth.uid() = user_id);

CREATE TRIGGER handle_autopay_rules_updated_at BEFORE UPDATE ON public.autopay_rules FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
