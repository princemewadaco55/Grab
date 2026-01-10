
import { supabase } from '../supabase';
import type { Product } from '../types';

const CATEGORIES = [
    { name: 'Electronics', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80', nouns: ['Laptop', 'Headphones', 'Smartphone', 'Watch', 'Camera', 'Speaker', 'Monitor', 'Keyboard'] },
    { name: 'Fashion', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=400&q=80', nouns: ['T-Shirt', 'Jeans', 'Jacket', 'Sneakers', 'Dress', 'Scarf', 'Hoodie', 'Bag'] },
    { name: 'Home', image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=400&q=80', nouns: ['Sofa', 'Lamp', 'Chair', 'Table', 'Vase', 'Cushion', 'Rug', 'Shelves'] },
    { name: 'Beauty', image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=400&q=80', nouns: ['Lipstick', 'Serum', 'Cream', 'Perfume', 'Mascara', 'Lotion', 'Oil', 'Mask'] },
    { name: 'Sports', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=400&q=80', nouns: ['Football', 'Bat', 'Jersey', 'Gloves', 'Mat', 'Dumbbell', 'Racket', 'Ball'] }
];

const ADJECTIVES = ['Premium', 'Wireless', 'Elegant', 'Modern', 'Classic', 'Durable', 'Lightweight', 'Pro', 'Smart', 'Cozy', 'Urban', 'Sleek'];

export const seedProducts = async () => {
    const products: Omit<Product, 'id'>[] = [];

    for (let i = 0; i < 100; i++) {
        const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
        const noun = category.nouns[Math.floor(Math.random() * category.nouns.length)];
        const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];

        // Add some randomization to images to avoid perfect duplicates if possible (though unsplash id is static here)
        // We'll just use the category base for now to ensure validity.

        products.push({
            name: `${adjective} ${noun} ${Math.floor(Math.random() * 1000)}`,
            description: `Experience the best with our ${adjective} ${noun}. Perfect for your daily needs. High quality and durable.`,
            price: Math.floor(Math.random() * 9000) + 500,
            category: category.name,
            image: category.image,
            rating: Number((3 + Math.random() * 2).toFixed(1)),
            reviews: Math.floor(Math.random() * 500),
            inStock: true,
            discount: Math.random() > 0.7 ? Math.floor(Math.random() * 40) + 10 : 0,
        });
    }

    const { error } = await supabase.from('products').insert(products);

    if (error) {
        console.error('Error seeding products:', error);
        return { success: false, error };
    }

    return { success: true };
};
