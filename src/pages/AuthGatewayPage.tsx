import { Link } from "react-router-dom";
import { ShoppingBag, Shield, Truck } from "lucide-react";

export default function AuthGatewayPage() {
    return (
        <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-8">
            <div className="w-full max-w-[1000px]">
                {/* Header */}
                <div className="text-center mb-16">
                    <Link to="/" className="inline-block mb-6 transform hover:scale-105 transition-transform duration-300">
                        <h1 className="text-5xl font-bold text-[#2874f0] tracking-tight">Grab<span className="text-slate-800">Portal</span></h1>
                        <p className="text-sm text-slate-500 font-medium tracking-widest uppercase mt-2">Secure Access Gateway</p>
                    </Link>
                    <p className="text-slate-500 text-xl mt-4 font-light">Select your role to continue</p>
                </div>

                {/* Portal Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Customer Portal */}
                    <Link
                        to="/auth/customer"
                        className="group bg-white shadow-soft hover:shadow-xl hover:-translate-y-2 transition-all p-8 text-center rounded-3xl border border-slate-100/50"
                    >
                        <div className="w-24 h-24 bg-blue-50 group-hover:bg-[#2874f0] transition-colors rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <ShoppingBag className="text-[#2874f0] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Customer</h2>
                        <p className="text-slate-500 text-base mb-8 leading-relaxed font-medium">Shop millions of products, track orders, and manage your account</p>
                        <div className="text-[#2874f0] font-bold text-lg flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                            Login / Sign Up <span className="text-2xl">→</span>
                        </div>
                    </Link>

                    {/* Admin Portal */}
                    <Link
                        to="/auth/admin"
                        className="group bg-white shadow-soft hover:shadow-xl hover:-translate-y-2 transition-all p-8 text-center rounded-3xl border border-slate-100/50"
                    >
                        <div className="w-24 h-24 bg-green-50 group-hover:bg-[#388e3c] transition-colors rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <Shield className="text-[#388e3c] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Admin</h2>
                        <p className="text-slate-500 text-base mb-8 leading-relaxed font-medium">Manage inventory, orders, customers, and view analytics</p>
                        <div className="text-[#388e3c] font-bold text-lg flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                            Access Dashboard <span className="text-2xl">→</span>
                        </div>
                    </Link>

                    {/* Delivery Portal */}
                    <Link
                        to="/auth/delivery"
                        className="group bg-white shadow-soft hover:shadow-xl hover:-translate-y-2 transition-all p-8 text-center rounded-3xl border border-slate-100/50"
                    >
                        <div className="w-24 h-24 bg-orange-50 group-hover:bg-[#fb641b] transition-colors rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <Truck className="text-[#fb641b] group-hover:text-white transition-colors" size={40} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Delivery</h2>
                        <p className="text-slate-500 text-base mb-8 leading-relaxed font-medium">View assigned routes, manage deliveries, and track earnings</p>
                        <div className="text-[#fb641b] font-bold text-lg flex items-center justify-center gap-2 group-hover:gap-3 transition-all">
                            Fleet Access <span className="text-2xl">→</span>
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
