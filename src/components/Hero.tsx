import { ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router';

export default function Hero() {
    return (
        <section className="pt-4 pb-8 md:py-8 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="relative overflow-hidden rounded-[2rem] bg-gray-900 text-white shadow-xl md:h-[380px] flex items-center">
                    {/* Background Image with Overlay */}
                    <div className="absolute inset-0 z-0">
                        <img
                            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop"
                            alt="Hero Banner"
                            className="w-full h-full object-cover opacity-60"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/50 to-transparent"></div>
                    </div>

                    {/* Content */}
                    <div className="relative z-10 p-8 md:p-16 max-w-2xl animate-reveal">
                        <div className="inline-block px-3 py-1 mb-4 text-[10px] font-black tracking-widest uppercase bg-accent-500 rounded-full">
                            Big Billion Days
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
                            The New <br />
                            <span className="text-primary-400">Gen Z Fashion</span>
                        </h1>
                        <p className="text-gray-300 font-medium mb-8 max-w-md text-sm md:text-base">
                            Up to 80% OFF on top brands. Grab the latest trends before they are gone.
                        </p>

                        <div className="flex gap-4">
                            <Link
                                to="/category/fashion"
                                className="btn-premium px-8 py-3 bg-white text-gray-900 hover:bg-gray-100 border-none shadow-lg inline-block text-center"
                            >
                                Shop Now
                            </Link>
                            <Link
                                to="/search?q=deals"
                                className="px-8 py-3 rounded-2xl font-bold bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all inline-block text-center"
                            >
                                View Deals
                            </Link>
                        </div>
                    </div>

                    {/* Floating Decorative Elements (Simplified) */}
                    <div className="absolute right-10 bottom-10 hidden md:block animate-float-subtle">
                        <div className="p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Offer Ends In</p>
                            <div className="text-2xl font-black font-mono">24 : 12 : 05</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

