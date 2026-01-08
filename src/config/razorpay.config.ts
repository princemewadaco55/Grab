export const RAZORPAY_CONFIG = {
    key_id: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    currency: 'INR',
    test_mode: import.meta.env.VITE_RAZORPAY_TEST_MODE === 'true',
    company_name: import.meta.env.VITE_COMPANY_NAME || 'Grab',
    company_logo: '/logo.png', // Add your logo path
};

export const PAYMENT_CONFIG = {
    min_cod_amount: Number(import.meta.env.VITE_MIN_COD_AMOUNT) || 0,
    max_cod_amount: Number(import.meta.env.VITE_MAX_COD_AMOUNT) || 50000,
    shipping_charges: Number(import.meta.env.VITE_SHIPPING_CHARGES) || 40,
};

// Payment method types
export type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'wallet' | 'cod';

export const PAYMENT_METHODS = {
    CARD: 'card' as PaymentMethod,
    UPI: 'upi' as PaymentMethod,
    NETBANKING: 'netbanking' as PaymentMethod,
    WALLET: 'wallet' as PaymentMethod,
    COD: 'cod' as PaymentMethod,
};

// Payment status types
export type PaymentStatus = 'pending' | 'initiated' | 'success' | 'failed' | 'refunded' | 'cancelled';

export const PAYMENT_STATUS = {
    PENDING: 'pending' as PaymentStatus,
    INITIATED: 'initiated' as PaymentStatus,
    SUCCESS: 'success' as PaymentStatus,
    FAILED: 'failed' as PaymentStatus,
    REFUNDED: 'refunded' as PaymentStatus,
    CANCELLED: 'cancelled' as PaymentStatus,
};
