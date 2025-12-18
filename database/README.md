# Database Setup Instructions

## Setting up Supabase Database

1. **Go to your Supabase Dashboard**: https://app.supabase.com/project/cfymedcsaebkhbhqazza

2. **Navigate to SQL Editor** (in the left sidebar)

3. **Run the schema.sql file**:
   - Copy the contents of `database/schema.sql`
   - Paste into the SQL Editor
   - Click "Run" to execute

4. **Verify the tables were created**:
   - Go to "Table Editor" in the sidebar
   - You should see: products, wishlist, cart, orders, order_items

5. **Check sample data**:
   - Click on the "products" table
   - You should see 12 sample products

## Database Tables

### Products
- Stores all product information
- Public read access
- Sample products included

### Wishlist
- User-specific wishlists
- Linked to auth.users
- RLS enabled

### Cart
- User shopping carts
- Linked to auth.users
- RLS enabled

### Orders & Order Items
- Order management system
- Linked to auth.users
- RLS enabled

## Next Steps

After setting up the database:
1. The app will automatically fetch products from Supabase
2. Users can add items to wishlist (requires authentication)
3. Cart functionality is ready to use
4. Order placement system is prepared

## Authentication

To enable user features (wishlist, cart, orders):
1. Go to Authentication > Providers in Supabase
2. Enable Email provider or social providers (Google, GitHub, etc.)
3. Users can sign up/login through the app
