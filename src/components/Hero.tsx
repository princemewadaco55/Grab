import { Search, ShieldCheck, Zap, ArrowRight, Star } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
    onSearch?: (query: string) => void;
}

export default function Hero({ onSearch }: HeroProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch?.(searchQuery);
    };

    return (
        <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gray-50 pt-32 pb-20">
            {/* Background Decorations */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-100 rounded-full blur-[120px] opacity-40 animate-float-subtle"></div>
                <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-secondary-100 rounded-full blur-[120px] opacity-30 animate-float-subtle" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div className="max-w-2xl animate-reveal">
                        {/* Status Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-100 shadow-sm mb-8">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200"></div>
                                ))}
                            </div>
                            <span className="text-xs font-bold text-gray-600 tracking-wide uppercase">
                                Trusted by 10k+ Customers
                            </span>
                        </div>

                        <h1 className="text-6xl md:text-8xl font-black text-gray-900 leading-[0.95] tracking-tight mb-8">
                            The New <br />
                            <span className="gradient-text">Era of Shop</span>
                        </h1>

                        <p className="text-lg text-gray-500 font-medium leading-relaxed mb-10 max-w-lg">
                            Curated excellence delivered at your doorstep. Experience the seamless blend of luxury and convenience.
                        </p>

                        <form onSubmit={handleSubmit} className="relative max-w-md group mb-12">
                            <div className="flex items-center gap-3 p-2 bg-white rounded-[2rem] shadow-premium border border-gray-50 group-focus-within:border-primary-200 transition-all duration-500">
                                <div className="flex-1 flex items-center px-4">
                                    <Search size={22} className="text-gray-400 mr-3" />
                                    <input
                                        type="text"
                                        placeholder="Search for perfection..."
                                        className="w-full py-4 text-base font-medium outline-none placeholder:text-gray-400 bg-transparent"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="h-14 w-14 rounded-full gradient-bg flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform active:scale-95">
                                    <ArrowRight size={24} />
                                </button>
                            </div>
                        </form>

                        <div className="flex items-center gap-8 border-t border-gray-100 pt-10">
                            <div>
                                <div className="flex items-center gap-1 mb-1">
                                    <span className="text-2xl font-black">4.9</span>
                                    <Star size={20} className="fill-yellow-400 text-yellow-400" />
                                </div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Average Rating</p>
                            </div>
                            <div className="w-px h-10 bg-gray-100"></div>
                            <div>
                                <div className="text-2xl font-black mb-1">24h</div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Fast Delivery</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative hidden lg:block">
                        {/* Main Visual Component */}
                        <div className="relative z-10 w-full aspect-square rounded-[3rem] overflow-hidden shadow-2xl animate-reveal" style={{ animationDelay: '0.2s' }}>
                            <img
                                src="https://images.unsplash.com/photo-1620712943543-bcc4628c71d0?q=80&w=1000&auto=format&fit=crop"
                                alt="Modern Lifestyle"
                                className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-1000"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent"></div>

                            <div className="absolute bottom-10 left-10 text-white">
                                <p className="text-xs font-black uppercase tracking-[0.3em] opacity-80 mb-2">Exclusive Collection</p>
                                <h3 className="text-3xl font-black">Modern Essentials</h3>
                            </div>
                        </div>

                        {/* Floating Cards */}
                        <div className="absolute -top-10 -right-10 z-20 w-48 p-4 bg-white/80 backdrop-blur-xl rounded-2xl shadow-premium animate-float-subtle">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-success/10 text-success rounded-lg">
                                    <ShieldCheck size={20} />
                                </div>
                                <span className="text-xs font-black uppercase tracking-wider text-gray-900">Protected</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-success w-full animate-pulse"></div>
                            </div>
                        </div>

                        <div className="absolute -bottom-12 -left-12 z-20 w-56 p-6 glass-morphism rounded-3xl animate-float-subtle" style={{ animationDelay: '1.5s' }}>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="h-12 w-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white shadow-glow">
                                    <Zap size={24} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Sales</p>
                                    <p className="text-xl font-black text-gray-900">12.5k+</p>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <div key={i} className="flex-1 h-3 bg-primary-100 rounded-full transition-all hover:bg-primary-500 cursor-pointer"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

