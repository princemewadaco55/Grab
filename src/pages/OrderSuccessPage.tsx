import { Link } from 'react-router-dom';
import { CheckCircle, Home, ShoppingBag } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Confetti from '../components/Confetti';

export default function OrderSuccessPage() {
    const orderNumber = `GRB-${Math.floor(Math.random() * 900000) + 100000}`;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={0} />
            <div className="h-32 sm:h-36 md:h-40" />

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="max-w-xl w-full text-center relative z-10">
                    {/* Success Card */}
                    <div className="bg-white rounded-3xl shadow-soft p-8 sm:p-12 border border-slate-100 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-emerald-500" />

                        <div className="mb-8 inline-flex items-center justify-center h-24 w-24 rounded-full bg-green-50 text-green-500 mb-6 mx-auto relative">
                            <CheckCircle className="w-12 h-12 relative z-10 animate-bounce-short" />
                            <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping-slow" />
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
                            Order Placed!
                        </h1>
                        <p className="text-slate-500 text-lg mb-8 leading-relaxed">
                            Thank you for your purchase. We've received your order and emailed you the receipt.
                        </p>

                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-8">
                            <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Number</span>
                                <span className="font-mono text-lg font-bold text-slate-900">{orderNumber}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Estimated Delivery</span>
                                <span className="text-sm font-semibold text-slate-700">3-5 Business Days</span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link
                                to="/"
                                className="flex-1 btn btn-primary py-3.5 flex items-center justify-center gap-2"
                            >
                                <Home className="w-5 h-5" />
                                Return Home
                            </Link>
                            <Link
                                to="/category/all"
                                className="flex-1 btn btn-outline py-3.5 flex items-center justify-center gap-2"
                            >
                                <ShoppingBag className="w-5 h-5" />
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <Confetti />
        </div>
    );
}
