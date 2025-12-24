export interface Product {
    id: string;
    name: string;
    price: number;
    image: string | null;
    description?: string;
    category?: string;
    rating?: number;
    reviews?: number;
    inStock?: boolean;
    discount?: number;
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface Category {
    id: string;
    name: string;
    icon: string;
    image?: string;
}

export interface Testimonial {
    id: string;
    name: string;
    avatar: string;
    rating: number;
    comment: string;
    date: string;
}

export interface Address {
    fullName: string;
    email: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

export interface Order {
    id: string;
    date?: string; // Optional because DB uses created_at
    created_at?: string; // Add created_at as it's common
    status: 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'pending';
    items: CartItem[];
    total_amount: number;
    address?: Address; // Make optional or match DB naming
    shipping_address?: any; // DB uses jsonb probably
}
