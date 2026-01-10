
import { supabase } from '../supabase';

const NAMES = ['John Doe', 'Alice Smith', 'Bob Johnson', 'Emma Wilson', 'Michael Brown'];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'];
const STATES = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal'];
const STREETS = ['123 Main St', '456 Park Ave', '789 Gandhi Rd', '321 Nehru Marg'];

export const seedOrders = async () => {
    // 1. Get valid products to link to
    const { data: products } = await supabase.from('products').select('id, price').limit(20);

    if (!products || products.length === 0) {
        console.error('No products found. Run product seeder first.');
        return { success: false, error: 'No products found' };
    }

    // 2. Get a user if possible
    const { data: profiles } = await supabase.from('profiles').select('id').limit(1);
    const userId = profiles && profiles.length > 0 ? profiles[0].id : null;

    const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    // items to insert later
    const allOrderItems = [];

    for (let i = 0; i < 20; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const name = NAMES[Math.floor(Math.random() * NAMES.length)];
        const city = CITIES[Math.floor(Math.random() * CITIES.length)];

        // Pick 1-3 random products
        const orderItems = [];
        const numItems = Math.floor(Math.random() * 3) + 1;
        let totalAmount = 0;

        for (let j = 0; j < numItems; j++) {
            const product = products[Math.floor(Math.random() * products.length)];
            const quantity = Math.floor(Math.random() * 2) + 1;
            orderItems.push({
                product_id: product.id,
                quantity: quantity,
                price: product.price
            });
            totalAmount += product.price * quantity;
        }

        // We need to insert order first to get ID
        const { data: orderData, error: orderError } = await supabase.from('orders').insert({
            user_id: userId,
            total_amount: totalAmount,
            status: status,
            payment_method: Math.random() > 0.5 ? 'UPI' : 'Card',
            shipping_address: {
                fullName: name,
                street: STREETS[Math.floor(Math.random() * STREETS.length)],
                city: city,
                state: STATES[CITIES.indexOf(city)],
                zipCode: '400001',
                phone: '9876543210'
            },
            // Some schemas might require items json for display, keeping it just in case, but real relational data is in order_items
            items: orderItems
        }).select().single();

        if (orderError) {
            console.error('Error inserting order:', orderError);
            continue;
        }

        if (orderData) {
            // Prepare order items
            for (const item of orderItems) {
                allOrderItems.push({
                    order_id: orderData.id,
                    product_id: item.product_id,
                    quantity: item.quantity,
                    price: item.price
                });
            }
        }
    }

    if (allOrderItems.length > 0) {
        const { error: itemsError } = await supabase.from('order_items').insert(allOrderItems);
        if (itemsError) {
            console.error('Error seeding order items:', itemsError);
            return { success: false, error: itemsError };
        }
    }

    return { success: true };
};
