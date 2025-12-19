import { Link } from 'react-router';
import { CheckCircle, Home, ShoppingBag, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Confetti from '../components/Confetti';

export default function OrderSuccessPage() {
    const orderNumber = `GRB-${Math.floor(Math.random() * 900000) + 100000}`;

    return (
        <div className="min-h-screen bg-mesh flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-xl w-full text-center relative z-10">
                    <div className="mb-8 inline-flex items-center justify-center h-40 w-40 rounded-full bg-white shadow-2xl animate-float relative">
                        <CheckCircle size={80} className="text-green-500 relative z-10" />
                        <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-20"></div>
                    </div>

                    <h1 className="mb-4 text-4xl font-black text-gray-900 leading-tight">
                        Thank You for Your Order!
                    </h1>
                    <p className="mb-8 text-lg text-gray-600 leading-relaxed font-medium">
                        Your order has been placed successfully. We'll send you an email confirmation with tracking details shortly.
                    </p>

                    <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-8 shadow-xl border border-white mb-10">
                        <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100">
                            <span className="text-xs font-black uppercase tracking-widest text-gray-400">Order Number</span>
                            <span className="text-lg font-black text-primary-600">{orderNumber}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-black uppercase tracking-widest text-gray-400">Estimated Delivery</span>
                            <span className="text-sm font-bold text-gray-900">3-5 Business Days</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            to="/"
                            className="btn-ripple flex items-center gap-2 rounded-2xl bg-primary-600 px-8 py-4 text-sm font-black text-white shadow-xl transition-all hover:bg-primary-700 active:scale-95"
                        >
                            <Home size={18} />
                            <span>BACK TO HOME</span>
                        </Link>
                        <Link
                            to="/category/electronics"
                            className="group flex items-center gap-2 rounded-2xl border-2 border-gray-200 bg-white px-8 py-4 text-sm font-black text-gray-700 shadow-sm transition-all hover:border-primary-500 hover:text-primary-600 active:scale-95"
                        >
                            <ShoppingBag size={18} />
                            <span>CONTINUE SHOPPING</span>
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
            <Confetti />
        </div>
    );
}
