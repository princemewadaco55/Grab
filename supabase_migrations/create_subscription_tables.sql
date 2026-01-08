-- Subscription Plans Table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  duration_months INTEGER NOT NULL,
  benefits JSONB, -- Array of strings
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Access Policies for subscription_plans
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active plans" ON subscription_plans FOR SELECT USING (is_active = true);
CREATE POLICY "Admin full access plans" ON subscription_plans FOR ALL USING (auth.role() = 'service_role' OR auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));


-- Update Profiles text to include subscription info (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'subscription_tier') THEN
        ALTER TABLE profiles ADD COLUMN subscription_tier TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'subscription_valid_until') THEN
        ALTER TABLE profiles ADD COLUMN subscription_valid_until TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;
