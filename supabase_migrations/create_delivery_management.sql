-- Add delivery_partner_id to orders table
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'delivery_partner_id') THEN
        ALTER TABLE orders ADD COLUMN delivery_partner_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- Create index for faster querying by delivery partner
CREATE INDEX IF NOT EXISTS idx_orders_delivery_partner ON orders(delivery_partner_id);

-- Update RLS policies for Orders to allow delivery partners to view their assigned orders
-- Note: Existing policies might be "Public read" or "User read own". We need to ensure Delivery Partners can read assigned orders.

-- Create a policy for Delivery Partners
CREATE POLICY "Delivery partners can view assigned orders" ON orders
    FOR SELECT
    USING (auth.uid() = delivery_partner_id);

-- Depending on strictness, we might want to allow them to update status too
CREATE POLICY "Delivery partners can update assigned orders" ON orders
    FOR UPDATE
    USING (auth.uid() = delivery_partner_id)
    WITH CHECK (auth.uid() = delivery_partner_id);
