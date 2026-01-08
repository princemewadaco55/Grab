-- Supabase Database Schema for Grab E-commerce App

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image TEXT,
  category TEXT,
  rating DECIMAL(2, 1),
  reviews INTEGER DEFAULT 0,
  in_stock BOOLEAN DEFAULT true,
  discount INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Wishlist Table
CREATE TABLE IF NOT EXISTS wishlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Cart Table
CREATE TABLE IF NOT EXISTS cart (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending',
  shipping_address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security Policies

-- Products: Public read access
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are viewable by everyone" ON products FOR SELECT USING (true);
CREATE POLICY "Products are insertable by authenticated users" ON products FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Products are updatable by authenticated users" ON products FOR UPDATE USING (auth.role() = 'authenticated');

-- Wishlist: Users can only access their own wishlist
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own wishlist" ON wishlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert into their own wishlist" ON wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete from their own wishlist" ON wishlist FOR DELETE USING (auth.uid() = user_id);

-- Cart: Users can only access their own cart
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own cart" ON cart FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert into their own cart" ON cart FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cart" ON cart FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete from their own cart" ON cart FOR DELETE USING (auth.uid() = user_id);

-- Orders: Users can only access their own orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Order Items: Users can only view order items for their own orders
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own order items" ON order_items FOR SELECT 
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

CREATE POLICY "Users can insert their own order items" ON order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);

-- Insert Sample Products
INSERT INTO products (name, description, price, image, category, rating, reviews, in_stock, discount) VALUES
('Apple iPhone 15 Pro', 'Latest iPhone with A17 Pro chip and titanium design', 129900.00, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400', 'Electronics', 4.8, 1250, true, 10),
('Samsung Galaxy S24 Ultra', 'Flagship Android phone with S Pen and 200MP camera', 124900.00, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400', 'Electronics', 4.7, 980, true, 15),
('Sony WH-1000XM5 Headphones', 'Industry-leading noise cancellation headphones', 29990.00, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400', 'Electronics', 4.9, 2100, true, 0),
('MacBook Pro 14" M3', 'Powerful laptop for professionals', 169900.00, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', 'Electronics', 4.9, 850, true, 5),
('Nike Air Max 270', 'Comfortable running shoes with Air cushioning', 12995.00, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 'Fashion', 4.6, 1500, true, 20),
('Levi''s 501 Original Jeans', 'Classic straight fit denim jeans', 3999.00, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', 'Fashion', 4.5, 890, true, 0),
('Adidas Ultraboost 22', 'Premium running shoes with Boost technology', 16999.00, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400', 'Fashion', 4.7, 1200, true, 10),
('Organic Almonds 500g', 'Premium quality organic almonds', 599.00, 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400', 'Groceries', 4.4, 450, true, 0),
('Extra Virgin Olive Oil 1L', 'Cold-pressed extra virgin olive oil', 899.00, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', 'Groceries', 4.6, 320, true, 15),
('Organic Quinoa 1kg', 'Premium organic quinoa grains', 449.00, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', 'Groceries', 4.5, 280, true, 0),
('IKEA POÄNG Armchair', 'Comfortable bentwood armchair', 8999.00, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', 'Home & Living', 4.7, 650, true, 0),
('Philips Hue Smart Bulbs', 'Color-changing smart LED bulbs (4-pack)', 5999.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', 'Home & Living', 4.6, 890, true, 10)
ON CONFLICT DO NOTHING;
