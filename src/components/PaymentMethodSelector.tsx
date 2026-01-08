import { CreditCard, Smartphone, Building2, Wallet, Banknote, Check } from 'lucide-react';
import { type PaymentMethod, PAYMENT_METHODS, PAYMENT_CONFIG } from '../config/razorpay.config';

interface PaymentMethodSelectorProps {
    selectedMethod: PaymentMethod | null;
    onSelect: (method: PaymentMethod) => void;
    totalAmount: number;
}

export default function PaymentMethodSelector({ selectedMethod, onSelect, totalAmount }: PaymentMethodSelectorProps) {
    const isCODAllowed = totalAmount >= PAYMENT_CONFIG.min_cod_amount && totalAmount <= PAYMENT_CONFIG.max_cod_amount;

    const paymentMethods = [
        {
            id: PAYMENT_METHODS.UPI,
            name: 'UPI',
            description: 'Google Pay, PhonePe, Paytm',
            icon: Smartphone,
            recommended: true,
            fees: 'FREE',
            color: 'from-green-500 to-green-600',
        },
        {
            id: PAYMENT_METHODS.CARD,
            name: 'Credit/Debit Card',
            description: 'Visa, Mastercard, RuPay, Amex',
            icon: CreditCard,
            recommended: false,
            fees: '2% + GST',
            color: 'from-blue-500 to-blue-600',
        },
        {
            id: PAYMENT_METHODS.NETBANKING,
            name: 'Net Banking',
            description: 'All major banks supported',
            icon: Building2,
            recommended: false,
            fees: '₹7 per transaction',
            color: 'from-purple-500 to-purple-600',
        },
        {
            id: PAYMENT_METHODS.WALLET,
            name: 'Wallets',
            description: 'Paytm, PhonePe, Amazon Pay',
            icon: Wallet,
            recommended: false,
            fees: '2% + GST',
            color: 'from-orange-500 to-orange-600',
        },
        {
            id: PAYMENT_METHODS.COD,
            name: 'Cash on Delivery',
            description: isCODAllowed ? 'Pay when you receive' : `Available for orders under ₹${PAYMENT_CONFIG.max_cod_amount.toLocaleString()}`,
            icon: Banknote,
            recommended: false,
            fees: 'FREE',
            color: 'from-amber-500 to-amber-600',
            disabled: !isCODAllowed,
        },
    ];

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Select Payment Method</h3>

            <div className="grid gap-4">
                {paymentMethods.map((method) => (
                    <button
                        key={method.id}
                        onClick={() => !method.disabled && onSelect(method.id)}
                        disabled={method.disabled}
                        className={`relative p-4 border-2 rounded-2xl transition-all text-left ${selectedMethod === method.id
                            ? 'border-primary-500 bg-primary-50/50 shadow-lg shadow-primary-500/20'
                            : method.disabled
                                ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
                                : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                            }`}
                    >
                        <div className="flex items-start gap-4">
                            {/* Icon */}
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center flex-shrink-0`}>
                                <method.icon className="w-6 h-6 text-white" />
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-slate-900">{method.name}</h4>
                                    {method.recommended && (
                                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                                            Recommended
                                        </span>
                                    )}
                                    {method.fees === 'FREE' && (
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                                            {method.fees}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 mt-0.5">{method.description}</p>
                                {method.fees !== 'FREE' && (
                                    <p className="text-xs text-slate-400 mt-1">Processing fee: {method.fees}</p>
                                )}
                            </div>

                            {/* Radio Indicator */}
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedMethod === method.id
                                ? 'border-primary-500 bg-primary-500'
                                : 'border-slate-300'
                                }`}>
                                {selectedMethod === method.id && (
                                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                                )}
                            </div>
                        </div>

                        {/* Security Badge */}
                        {selectedMethod === method.id && method.id !== PAYMENT_METHODS.COD && (
                            <div className="mt-3 pt-3 border-t border-primary-100">
                                <div className="flex items-center gap-2 text-xs text-primary-700">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <span className="font-semibold">Secured by Razorpay • PCI DSS Compliant</span>
                                </div>
                            </div>
                        )}
                    </button>
                ))}
            </div>

            {/* COD Info */}
            {!isCODAllowed && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
                    <p className="text-amber-800">
                        <span className="font-semibold">Cash on Delivery</span> is available for orders between ₹{PAYMENT_CONFIG.min_cod_amount.toLocaleString()} and ₹{PAYMENT_CONFIG.max_cod_amount.toLocaleString()}.
                    </p>
                </div>
            )}
        </div>
    );
}
