import { supabase } from '../supabase';
import { RAZORPAY_CONFIG, type PaymentMethod, type PaymentStatus } from '../config/razorpay.config';

// Declare Razorpay on window (loaded via script tag)
declare global {
    interface Window {
        Razorpay: any;
    }
}

export interface PaymentData {
    orderId: string;
    userId: string;
    amount: number;
    currency?: string;
    paymentMethod: PaymentMethod;
}

export interface RazorpayOrderResponse {
    id: string;
    amount: number;
    currency: string;
}

/**
 * Create a Razorpay order
 * Note: In production, this should be done on backend for security
 * For MVP, we're creating orders client-side
 */
export async function createRazorpayOrder(amount: number): Promise<RazorpayOrderResponse> {
    // In production, call your backend API
    // For now, we'll create a pseudo-order (Razorpay will generate real order_id)
    const order = {
        id: `order_${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
        amount: Math.round(amount * 100), // Convert to paise
        currency: RAZORPAY_CONFIG.currency,
    };

    console.log('Created Razorpay order:', order);
    return order;
}

/**
 * Save payment record to Supabase
 */
export async function savePayment(paymentData: {
    order_id?: string;
    user_id: string;
    amount: number;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    payment_method_details?: any;
    failure_reason?: string;
}) {
    const { data, error } = await supabase
        .from('payments')
        .insert([{
            ...paymentData,
            currency: 'INR',
            created_at: new Date().toISOString(),
        }])
        .select()
        .single();

    if (error) {
        console.error('Error saving payment:', error);
        throw error;
    }

    return data;
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(
    paymentId: string,
    status: PaymentStatus,
    additionalData?: {
        razorpay_payment_id?: string;
        razorpay_signature?: string;
        transaction_id?: string;
        failure_reason?: string;
        failure_code?: string;
    }
) {
    const { data, error } = await supabase
        .from('payments')
        .update({
            payment_status: status,
            transaction_date: status === 'success' ? new Date().toISOString() : null,
            ...additionalData,
        })
        .eq('id', paymentId)
        .select()
        .single();

    if (error) {
        console.error('Error updating payment:', error);
        throw error;
    }

    return data;
}

/**
 * Get payment details
 */
export async function getPaymentDetails(paymentId: string) {
    const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('id', paymentId)
        .single();

    if (error) {
        console.error('Error fetching payment:', error);
        throw error;
    }

    return data;
}

/**
 * Initialize Razorpay checkout
 */
export function initializeRazorpayCheckout({
    amount,
    orderId,
    onSuccess,
    onFailure,
    customerInfo,
}: {
    amount: number;
    orderId: string;
    onSuccess: (response: any) => void;
    onFailure: (error: any) => void;
    customerInfo?: {
        name?: string;
        email?: string;
        contact?: string;
    };
}) {
    if (!window.Razorpay) {
        console.error('Razorpay SDK not loaded');
        onFailure({ message: 'Payment gateway not available' });
        return;
    }

    const options = {
        key: RAZORPAY_CONFIG.key_id,
        amount: Math.round(amount * 100), // Convert to paise
        currency: RAZORPAY_CONFIG.currency,
        name: RAZORPAY_CONFIG.company_name,
        description: `Order #${orderId.slice(0, 8)}`,
        image: RAZORPAY_CONFIG.company_logo,
        order_id: orderId,
        handler: function (response: any) {
            console.log('Payment successful:', response);
            onSuccess(response);
        },
        prefill: {
            name: customerInfo?.name || '',
            email: customerInfo?.email || '',
            contact: customerInfo?.contact || '',
        },
        theme: {
            color: '#2874f0', // Your brand color
        },
        modal: {
            ondismiss: function () {
                console.log('Payment modal closed');
                onFailure({ message: 'Payment cancelled by user' });
            },
        },
    };

    const rzp = new window.Razorpay(options);

    rzp.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response);
        onFailure(response.error);
    });

    rzp.open();
}

/**
 * Verify payment signature (should be done on backend in production)
 */
export async function verifyPaymentSignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
): Promise<boolean> {
    // In production, send these to your backend for verification
    // Backend should use RAZORPAY_KEY_SECRET to verify

    // For MVP, we'll trust the payment if we receive all three
    // WARNING: This is not secure for production!
    if (razorpayOrderId && razorpayPaymentId && razorpaySignature) {
        console.log('Payment signature present (should verify on backend)');
        return true;
    }

    return false;
}

/**
 * Link payment to order
 */
export async function linkPaymentToOrder(orderId: string, paymentId: string) {
    const { error } = await supabase
        .from('orders')
        .update({ payment_id: paymentId })
        .eq('id', orderId);

    if (error) {
        console.error('Error linking payment to order:', error);
        throw error;
    }
}
