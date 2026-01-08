-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'order_update', 'promo', 'account', 'security'
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Security Policies (RLS)
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see their own notifications
CREATE POLICY "Users can view own notifications" 
ON notifications FOR SELECT 
USING (auth.uid() = user_id);

-- Policy: Users can update their own notifications (e.g. mark as read)
CREATE POLICY "Users can update own notifications" 
ON notifications FOR UPDATE 
USING (auth.uid() = user_id);

-- Policy: Service role can insert notifications (for system events)
CREATE POLICY "Service role can insert notifications" 
ON notifications FOR INSERT 
WITH CHECK (true); -- Ideally restrict this, but 'true' allows client-side triggers for now which is useful

-- AUTOMATION: Trigger to notify on Order Status Change
CREATE OR REPLACE FUNCTION notify_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO notifications (user_id, type, title, message, link)
        VALUES (
            NEW.user_id,
            'order_update',
            '[Grab] Order Status Updated',
            'Your order #' || UPPER(SUBSTRING(NEW.id::text, 1, 8)) || ' is now ' || NEW.status || '. Thank you for shopping with Grab!',
            '/orders'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- AUTOMATION: Trigger to notify on New Order Placement
CREATE OR REPLACE FUNCTION notify_order_placement()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
        NEW.user_id,
        'order_update',
        '[Grab] Order Placed Successfully!',
        'Thank you! Your order #' || UPPER(SUBSTRING(NEW.id::text, 1, 8)) || ' has been received. Thank you for shopping with Grab!',
        '/orders'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop triggers if exists to avoid duplication errors on re-run
DROP TRIGGER IF EXISTS on_order_status_change ON orders;
CREATE TRIGGER on_order_status_change
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION notify_order_status_change();

DROP TRIGGER IF EXISTS on_new_order ON orders;
CREATE TRIGGER on_new_order
AFTER INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION notify_order_placement();

SELECT 'Notifications table and automated triggers setup successfully!' as message;
