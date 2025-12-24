import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Minus, ShieldCheck } from "lucide-react";
import { useCart } from "../hooks/useCart";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { supabase } from "../supabase";
import { useToast } from "../hooks/useToast";
import ToastContainer from "../components/Toast";

export default function CartPage() {
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
    const { toasts, addToast, removeToast } = useToast();

    const { cart, updateQuantity, removeFromCart, total, itemCount } = useCart();
    const navigate = useNavigate();

    // Calculate details
    const mrp = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const standardDiscount = mrp - total;
    const couponDiscount = appliedCoupon ? appliedCoupon.discount_amount : 0;
    const finalTotal = total - couponDiscount;

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            addToast('Please enter a coupon code', 'warning');
            return;
        }

        const { data, error } = await supabase
            .from('coupons')
            .select('*')
            .eq('code', couponCode.toUpperCase())
            .single();

        if (error || !data) {
            addToast('Invalid coupon code', 'error');
            setAppliedCoupon(null);
            return;
        }

        if (new Date(data.valid_until) < new Date()) {
            addToast('This coupon has expired', 'error');
            return;
        }

        if (total < data.min_order_value) {
            addToast(`Minimum order value of ₹${data.min_order_value} required`, 'warning');
            return;
        }

        setAppliedCoupon(data);
        addToast(`Coupon '${data.code}' applied! You save ₹${data.discount_amount}`, 'success');
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponCode('');
        addToast('Coupon removed', 'info');
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            {/* Header */}
            <Header cartItemCount={itemCount} />

            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            {/* Main Content */}
            <main className="flex-1 py-4">
                <div className="max-w-[1200px] mx-auto px-4">
                    <div className="flex flex-col lg:flex-row gap-4">

                        {/* LEFT COLUMN: Cart Items */}
                        <div className="lg:flex-[2]">
                            {/* Address Bar */}
                            <div className="bg-white px-5 py-3 rounded-sm shadow-sm mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-3 text-[14px]">
                                    <span className="text-[#212121]">
                                        Deliver to: <span className="font-semibold">Prince Mewada, 380001</span>
                                    </span>
                                    <span className="bg-[#f0f0f0] px-2 py-0.5 rounded-sm text-[11px] text-[#878787] font-medium">
                                        HOME
                                    </span>
                                </div>
                                <button className="text-[#2874f0] font-medium text-[14px] border border-[#e0e0e0] px-4 py-2 rounded-sm bg-white hover:shadow-sm transition-shadow">
                                    Change
                                </button>
                            </div>

                            {cart.length === 0 ? (
                                <div className="bg-white p-8 rounded-sm shadow-sm text-center py-16">
                                    <img
                                        src="https://rukminim1.flixcart.com/www/800/800/promos/16/05/2019/d438a32e-765a-4d8b-b4a6-520b560971e8.png?q=90"
                                        alt="Empty Cart"
                                        className="h-[162px] mx-auto mb-6"
                                    />
                                    <h3 className="text-[18px] font-medium text-[#212121] mb-2">Your cart is empty!</h3>
                                    <p className="text-[14px] text-[#878787] mb-6">Add items to it now.</p>
                                    <Link
                                        to="/"
                                        className="inline-block px-16 py-3 bg-[#2874f0] text-white font-medium text-[14px] shadow-sm hover:shadow-md rounded-sm uppercase"
                                    >
                                        Shop Now
                                    </Link>
                                </div>
                            ) : (
                                <div className="bg-white rounded-sm shadow-sm">
                                    {/* Cart Header */}
                                    <div className="px-6 py-4 border-b border-[#f0f0f0]">
                                        <h2 className="text-[18px] font-medium text-[#212121]">
                                            My Cart ({itemCount})
                                        </h2>
                                    </div>

                                    {/* Cart Items */}
                                    {cart.map((item, index) => (
                                        <div
                                            key={item.product.id}
                                            className={`p-6 ${index !== cart.length - 1 ? 'border-b border-[#f0f0f0]' : ''}`}
                                        >
                                            <div className="flex gap-6">
                                                {/* Image - Larger size */}
                                                <div className="w-[140px] flex-shrink-0">
                                                    <div className="w-[140px] h-[140px] flex items-center justify-center bg-[#f5f5f5] rounded-sm">
                                                        <img
                                                            src={item.product.image || ''}
                                                            alt={item.product.name}
                                                            className="max-h-full max-w-full object-contain"
                                                        />
                                                    </div>
                                                    {/* Quantity Controls - Below Image */}
                                                    <div className="flex items-center justify-center gap-2 mt-4">
                                                        <button
                                                            disabled={item.quantity <= 1}
                                                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                                            className="w-[28px] h-[28px] rounded-full border border-[#c2c2c2] flex items-center justify-center disabled:opacity-30 hover:bg-gray-50 bg-white"
                                                        >
                                                            <Minus size={14} className="text-[#212121]" />
                                                        </button>
                                                        <div className="w-[45px] text-center border border-[#c2c2c2] py-1 font-medium text-[14px] bg-white text-[#212121]">
                                                            {item.quantity}
                                                        </div>
                                                        <button
                                                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                                            className="w-[28px] h-[28px] rounded-full border border-[#c2c2c2] flex items-center justify-center hover:bg-gray-50 bg-white"
                                                        >
                                                            <Plus size={14} className="text-[#212121]" />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Product Info */}
                                                <div className="flex-1 min-w-0">
                                                    {/* Product Name */}
                                                    <Link
                                                        to={`/product/${item.product.id}`}
                                                        className="text-[16px] text-[#212121] hover:text-[#2874f0] line-clamp-2 mb-2 block transition-colors"
                                                    >
                                                        {item.product.name}
                                                    </Link>

                                                    {/* Seller */}
                                                    <p className="text-[14px] text-[#878787] mb-4">
                                                        Seller: <span className="text-[#2874f0]">SuperComNet</span>
                                                    </p>

                                                    {/* Price Section - Better spacing */}
                                                    <div className="flex items-baseline gap-3 mb-4">
                                                        <span className="text-[18px] font-semibold text-[#212121]">
                                                            ₹{(item.product.price * (1 - (item.product.discount || 0) / 100)).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                                        </span>
                                                        <span className="text-[14px] text-[#878787] line-through">
                                                            ₹{item.product.price.toLocaleString()}
                                                        </span>
                                                        <span className="text-[14px] font-medium text-[#388e3c]">
                                                            {item.product.discount}% Off
                                                        </span>
                                                    </div>

                                                    {/* Delivery Info */}
                                                    <p className="text-[13px] text-[#212121] mb-4">
                                                        Delivery by <span className="font-medium">Tomorrow, Sun</span> |
                                                        <span className="text-[#388e3c] font-medium ml-1">Free</span>
                                                        <span className="text-[#878787] line-through ml-1">₹40</span>
                                                    </p>

                                                    {/* Action Buttons - Clear separation */}
                                                    <div className="flex items-center gap-4 pt-2">
                                                        <button
                                                            onClick={() => navigate(`/product/${item.product.id}`)}
                                                            className="text-[14px] font-semibold text-[#212121] hover:text-[#2874f0] uppercase tracking-wide transition-colors"
                                                        >
                                                            Save for Later
                                                        </button>
                                                        <span className="text-[#e0e0e0]">|</span>
                                                        <button
                                                            onClick={() => removeFromCart(item.product.id)}
                                                            className="text-[14px] font-semibold text-[#212121] hover:text-[#2874f0] uppercase tracking-wide transition-colors"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Place Order Bar */}
                                    <div className="bg-white border-t border-[#e0e0e0] px-6 py-4 flex justify-end sticky bottom-0 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
                                        <button
                                            onClick={() => navigate('/checkout', { state: { appliedCoupon, finalTotal } })}
                                            className="bg-[#fb641b] text-white font-semibold text-[16px] px-20 py-4 uppercase rounded-sm shadow-sm hover:shadow-md transition-shadow"
                                        >
                                            Place Order
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* RIGHT COLUMN: Price Details */}
                        {cart.length > 0 && (
                            <div className="lg:flex-1 lg:max-w-[380px]">
                                <div className="sticky top-[88px] space-y-3">
                                    {/* Apply Coupon Section */}
                                    <div className="bg-white rounded-sm shadow-sm p-4">
                                        <div className="text-[#878787] font-semibold uppercase text-[12px] mb-3 tracking-wide">
                                            Apply Coupon
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                disabled={!!appliedCoupon}
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value)}
                                                placeholder="Enter coupon code"
                                                className="flex-1 border border-[#c2c2c2] rounded-sm px-3 py-2.5 text-[14px] outline-none focus:border-[#2874f0] uppercase placeholder:normal-case disabled:bg-gray-50"
                                            />
                                            {appliedCoupon ? (
                                                <button
                                                    onClick={handleRemoveCoupon}
                                                    className="text-red-500 font-semibold text-[14px] px-4 uppercase hover:text-red-600 transition-colors"
                                                >
                                                    Remove
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={handleApplyCoupon}
                                                    className="text-[#2874f0] font-semibold text-[14px] px-4 uppercase hover:text-[#1a5dc9] transition-colors"
                                                >
                                                    Apply
                                                </button>
                                            )}
                                        </div>
                                        {appliedCoupon && (
                                            <div className="mt-3 text-[#388e3c] text-[13px] flex items-center gap-1.5">
                                                <ShieldCheck size={16} />
                                                Coupon applied successfully!
                                            </div>
                                        )}
                                    </div>

                                    {/* Price Summary */}
                                    <div className="bg-white rounded-sm shadow-sm">
                                        <div className="text-[#878787] font-semibold border-b border-[#f0f0f0] px-5 py-3 uppercase text-[12px] tracking-wide">
                                            Price Details
                                        </div>
                                        <div className="p-5 space-y-4">
                                            <div className="flex justify-between text-[15px]">
                                                <span className="text-[#212121]">Price ({itemCount} items)</span>
                                                <span className="text-[#212121]">₹{mrp.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-[15px]">
                                                <span className="text-[#212121]">Discount</span>
                                                <span className="text-[#388e3c]">− ₹{standardDiscount.toLocaleString()}</span>
                                            </div>
                                            {appliedCoupon && (
                                                <div className="flex justify-between text-[15px]">
                                                    <span className="text-[#212121]">Coupon Discount</span>
                                                    <span className="text-[#388e3c]">− ₹{couponDiscount.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between text-[15px]">
                                                <span className="text-[#212121]">Delivery Charges</span>
                                                <span className="text-[#388e3c]">Free</span>
                                            </div>

                                            <div className="border-t border-dashed border-[#e0e0e0] pt-4 mt-4">
                                                <div className="flex justify-between text-[18px] font-semibold">
                                                    <span className="text-[#212121]">Total Amount</span>
                                                    <span className="text-[#212121]">₹{finalTotal.toLocaleString()}</span>
                                                </div>
                                            </div>

                                            <div className="border-t border-dashed border-[#e0e0e0] pt-4">
                                                <p className="text-[#388e3c] font-medium text-[14px]">
                                                    You will save ₹{(standardDiscount + couponDiscount).toLocaleString()} on this order
                                                </p>
                                            </div>
                                        </div>

                                        {/* Trust Badge */}
                                        <div className="px-5 py-4 border-t border-[#f0f0f0] flex items-center gap-3 text-[#878787] text-[13px] bg-[#fafafa]">
                                            <ShieldCheck size={24} className="text-[#878787] flex-shrink-0" />
                                            <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <Footer />

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
