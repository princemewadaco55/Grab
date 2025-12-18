import { Link, useNavigate } from 'react-router';
import { Heart, ShoppingBag, Trash2, User, Package, Clock, LogOut, ArrowRight, Star } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';
import ToastContainer from '../components/Toast';

export default function WishlistPage() {
    const { addToast, toasts, removeToast } = useToast();
    const { addToCart } = useCart();
    const [wishlist, setWishlist] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchWishlist = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            const { data, error } = await supabase
                .from('wishlist')
                .select(`
                    id,
                    product_id,
                    products (*)
                `)
                .eq('user_id', user.id);

            if (data) {
                setWishlist(data.map(item => item.products));
            }
            setLoading(false);
        };
        fetchWishlist();
    }, [navigate]);

    const handleRemoveFromWishlist = async (productId: string) => {
        const { error } = await supabase
            .from('wishlist')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', productId);

        if (!error) {
            setWishlist(prev => prev.filter(p => p.id !== productId));
            addToast("Removed from wishlist", "info");
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const handleAddToCart = (product: any) => {
        addToCart(product);
        addToast(`${product.name} added to cart!`, "success");
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-mesh">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 py-12 md:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid gap-12 lg:grid-cols-4">
                        {/* Sidebar (Consistent) */}
                        <aside className="lg:col-span-1 space-y-4">
                            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 overflow-hidden relative group">
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className="mb-4 h-24 w-24 rounded-full bg-mesh-vibrant flex items-center justify-center text-white shadow-xl relative transition-transform">
                                        <User size={40} />
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900 mb-1">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User"}</h2>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-wrap">{user?.email}</p>
                                </div>
                                <div className="absolute top-0 right-0 h-32 w-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            </div>

                            <nav className="bg-white rounded-[32px] p-4 shadow-sm border border-gray-100 space-y-2">
                                <Link to="/dashboard" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Package size={18} />
                                    Dashboard
                                </Link>
                                <Link to="/profile" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <User size={18} />
                                    Profile Settings
                                </Link>
                                <Link to="/orders" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Clock size={18} />
                                    Order History
                                </Link>
                                <Link to="/wishlist" className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-primary-50 text-primary-600 font-black text-xs uppercase tracking-widest transition-all">
                                    <Heart size={18} />
                                    My Wishlist
                                </Link>
                                <div className="pt-4 mt-4 border-t border-gray-50">
                                    <button onClick={handleLogout} className="flex w-full items-center gap-3 px-6 py-4 rounded-2xl text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-50 transition-all text-left">
                                        <LogOut size={18} />
                                        Sign Out
                                    </button>
                                </div>
                            </nav>
                        </aside>

                        {/* Wishlist Content */}
                        <div className="lg:col-span-3 space-y-8">
                            <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden min-h-[600px]">
                                <div className="px-8 py-8 border-b border-gray-50 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">My Wishlist</h3>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">{wishlist.length} Items saved for later</p>
                                    </div>
                                    {wishlist.length > 0 && (
                                        <button className="text-xs font-black text-primary-500 uppercase tracking-widest hover:underline flex items-center gap-2">
                                            Move All to Cart <ArrowRight size={14} />
                                        </button>
                                    )}
                                </div>

                                {wishlist.length > 0 ? (
                                    <div className="p-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {wishlist.map((product) => (
                                            <div key={product.id} className="group relative bg-white rounded-[32px] border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
                                                {/* Image */}
                                                <div className="relative aspect-square overflow-hidden bg-gray-50">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                    <div className="absolute top-4 right-4">
                                                        <button
                                                            onClick={() => handleRemoveFromWishlist(product.id)}
                                                            className="p-3 rounded-2xl bg-white/80 backdrop-blur-md text-red-500 shadow-sm hover:bg-white transition-colors"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Info */}
                                                <div className="p-6">
                                                    <div className="flex items-center gap-1 mb-2">
                                                        <Star size={12} className="fill-amber-400 text-amber-400" />
                                                        <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">{product.rating}</span>
                                                    </div>
                                                    <h4 className="font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">{product.name}</h4>
                                                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">{product.category}</p>

                                                    <div className="flex items-center justify-between gap-4">
                                                        <p className="text-lg font-black text-primary-600">₹{product.price.toLocaleString()}</p>
                                                        <button
                                                            onClick={() => handleAddToCart(product)}
                                                            className="p-3 rounded-2xl bg-gray-900 text-white shadow-lg hover:bg-primary-600 hover:scale-110 active:scale-95 transition-all"
                                                        >
                                                            <ShoppingBag size={18} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full py-20 px-8 text-center">
                                        <div className="mb-8 inline-flex items-center justify-center h-40 w-40 rounded-full bg-pink-50 text-pink-500 animate-float">
                                            <Heart size={80} className="fill-current opacity-20" />
                                            <Heart size={60} className="absolute stroke-[4px]" />
                                        </div>
                                        <h4 className="text-2xl font-black text-gray-900 mb-2">Your wishlist is empty</h4>
                                        <p className="text-gray-500 font-bold max-w-sm mx-auto mb-10 leading-relaxed uppercase tracking-widest text-xs">Explore our collections and save your favorite items for later!</p>
                                        <Link
                                            to="/"
                                            className="btn-ripple bg-primary-600 text-white px-12 py-5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl"
                                        >
                                            Start Exploring
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
