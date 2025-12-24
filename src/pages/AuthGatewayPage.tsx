import { Link } from "react-router-dom";
import { ShoppingBag, Shield, Truck } from "lucide-react";

export default function AuthGatewayPage() {
    return (
        <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-8">
            <div className="w-full max-w-[1000px]">
                {/* Header */}
                <div className="text-center mb-14">
                    <Link to="/" className="inline-block mb-5">
                        <h1 className="text-4xl font-medium text-[#2874f0]">Grab</h1>
                        <p className="text-sm text-[#878787] italic">Explore <span className="text-[#ffe500]">Plus</span></p>
                    </Link>
                    <p className="text-gray-600 text-lg mt-4">Select your portal to continue</p>
                </div>

                {/* Portal Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Customer Portal */}
                    <Link
                        to="/auth/customer"
                        className="group bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] hover:shadow-[0_6px_16px_0_rgba(0,0,0,0.12)] transition-all p-10 text-center rounded"
                    >
                        <div className="w-24 h-24 bg-blue-50 group-hover:bg-[#2874f0] transition-colors rounded-full flex items-center justify-center mx-auto mb-7">
                            <ShoppingBag className="text-[#2874f0] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-xl font-medium text-gray-800 mb-3">Customer</h2>
                        <p className="text-gray-500 text-base mb-6 leading-relaxed">Shop, track orders, and manage your account</p>
                        <div className="text-[#2874f0] font-semibold text-base">
                            Login / Sign Up →
                        </div>
                    </Link>

                    {/* Admin Portal */}
                    <Link
                        to="/auth/admin"
                        className="group bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] hover:shadow-[0_6px_16px_0_rgba(0,0,0,0.12)] transition-all p-10 text-center rounded"
                    >
                        <div className="w-24 h-24 bg-green-50 group-hover:bg-[#388e3c] transition-colors rounded-full flex items-center justify-center mx-auto mb-7">
                            <Shield className="text-[#388e3c] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-xl font-medium text-gray-800 mb-3">Admin</h2>
                        <p className="text-gray-500 text-base mb-6 leading-relaxed">Manage products, orders, users and analytics</p>
                        <div className="text-[#388e3c] font-semibold text-base">
                            Access Dashboard →
                        </div>
                    </Link>

                    {/* Delivery Portal */}
                    <Link
                        to="/auth/delivery"
                        className="group bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] hover:shadow-[0_6px_16px_0_rgba(0,0,0,0.12)] transition-all p-10 text-center rounded"
                    >
                        <div className="w-24 h-24 bg-orange-50 group-hover:bg-[#fb641b] transition-colors rounded-full flex items-center justify-center mx-auto mb-7">
                            <Truck className="text-[#fb641b] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-xl font-medium text-gray-800 mb-3">Delivery</h2>
                        <p className="text-gray-500 text-base mb-6 leading-relaxed">View routes, manage deliveries, track earnings</p>
                        <div className="text-[#fb641b] font-semibold text-base">
                            Fleet Access →
                        </div>
                    </Link>

                </div>

                {/* Footer */}
                <div className="text-center mt-14">
                    <Link to="/" className="text-gray-500 hover:text-[#2874f0] text-base transition-colors">
                        ← Back to Store
                    </Link>
                </div>
            </div>
        </div>
    );
}
