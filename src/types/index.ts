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
    date: string;
    status: 'processing' | 'shipped' | 'delivered' | 'cancelled';
    items: CartItem[];
    total: number;
    address: Address;
}
