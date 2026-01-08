-- Create payments table for storing all payment transactions
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),
    
    -- Amount details
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    
    -- Payment method
    payment_method VARCHAR(50), -- 'card', 'upi', 'netbanking', 'wallet', 'cod'
    payment_method_details JSONB, -- Card last 4 digits, UPI ID, etc.
    
    -- Payment status
    payment_status VARCHAR(20) DEFAULT 'pending', 
    -- 'pending', 'initiated', 'success', 'failed', 'refunded', 'cancelled'
    
    -- Razorpay IDs
    razorpay_order_id VARCHAR(255) UNIQUE,
    razorpay_payment_id VARCHAR(255) UNIQUE,
    razorpay_signature VARCHAR(255),
    
    -- Transaction details
    transaction_id VARCHAR(255), -- Bank/UPI transaction ID
    transaction_date TIMESTAMP,
    
    -- Error handling
    failure_reason TEXT,
    failure_code VARCHAR(50),
    
    -- Refund details (if applicable)
    refund_amount DECIMAL(10,2),
    refund_id VARCHAR(255),
    refund_status VARCHAR(20),
    refunded_at TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_razorpay_order_id ON payments(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Add payment_id to orders table if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='orders' AND column_name='payment_id'
    ) THEN
        ALTER TABLE orders ADD COLUMN payment_id UUID REFERENCES payments(id);
    END IF;
END $$;

-- Create index on orders.payment_id
CREATE INDEX IF NOT EXISTS idx_orders_payment_id ON orders(payment_id);

-- Enable Row Level Security
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own payments
CREATE POLICY IF NOT EXISTS "Users can view own payments"
ON payments FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can insert their own payments
CREATE POLICY IF NOT EXISTS "Users can insert own payments"
ON payments FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Allow service role full access
CREATE POLICY IF NOT EXISTS "Service role has full access to payments"
ON payments FOR ALL
USING (auth.role() = 'service_role');

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
CREATE TRIGGER update_payments_updated_at
BEFORE UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Success message
SELECT 'Payments table created successfully!' as message;
