
import { supabase } from '../supabase';

const NAMES = ['John Doe', 'Alice Smith', 'Bob Johnson', 'Emma Wilson', 'Michael Brown'];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'];
const STATES = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal'];
const STREETS = ['123 Main St', '456 Park Ave', '789 Gandhi Rd', '321 Nehru Marg'];

export const seedOrders = async () => {
    const orders = [];
    const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    // We need a valid user_id usually, but if the table allows null or we don't have auth setup effectively for this test,
    // we might hit constraints. However, in this dev setup, let's try to get a random user or create without one if allowed.
    // For now, let's assume we can insert without user_id or use a placeholder if RLS allows.
    // BETTER: Fetch a real user id.

    const { data: users } = await supabase.auth.getUser();
    // Actually auth.getUser() gets current user. We need a list of ids from profiles maybe?
    // Let's first try to check if we can get a user from 'profiles' table if it exists.

    const { data: profiles } = await supabase.from('profiles').select('id').limit(1);
    const userId = profiles && profiles.length > 0 ? profiles[0].id : null;

    for (let i = 0; i < 20; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const name = NAMES[Math.floor(Math.random() * NAMES.length)];
        const city = CITIES[Math.floor(Math.random() * CITIES.length)];

        orders.push({
            user_id: userId, // Might be null, hope DB schema allows or we have a user
            total_amount: Math.floor(Math.random() * 10000) + 500,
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
            items: [ // Adding dummy items json structure
                { id: '1', name: 'Product A', price: 1000, quantity: 1 },
                { id: '2', name: 'Product B', price: 500, quantity: 2 }
            ]
        });
    }

    const { error } = await supabase.from('orders').insert(orders);

    if (error) {
        console.error('Error seeding orders:', error);
        return { success: false, error };
    }

    return { success: true };
};
