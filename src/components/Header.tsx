import {
    Heart,
    ShoppingCart,
    User,
    Menu,
    X,
    Search,
    Smartphone,
    Shirt,
    ShoppingBag,
    Home as HomeIcon,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

interface HeaderProps {
    cartItemCount?: number;
    onCartClick?: () => void;
    onWishlistClick?: () => void;
}

export default function Header({
    cartItemCount = 0,
    onCartClick,
    onWishlistClick,
}: HeaderProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsLoggedIn(!!session);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchQuery('');
        setMobileMenuOpen(false);
    };

    const navLinks = [
        { name: 'Home', path: '/home', icon: HomeIcon },
        { name: 'Electronics', path: '/category/electronics', icon: Smartphone },
        { name: 'Fashion', path: '/category/fashion', icon: Shirt },
        { name: 'Groceries', path: '/category/groceries', icon: ShoppingBag },
    ];

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
            <div className="w-full max-w-[1600px] mx-auto px-4 lg:px-6 h-[72px] flex items-center justify-between gap-4">

                {/* 1. Logo Section */}
                <Link to="/home" className="flex items-center gap-2 min-w-fit">
                    <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary-600 text-white">
                        <ShoppingBag size={18} />
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-xl font-black text-primary-600 italic tracking-tighter leading-none">
                            Grab
                        </h1>
                        <span className="text-[10px] font-bold text-gray-400 italic hover:underline cursor-pointer">
                            Explore Plus
                            <span className="text-yellow-400 ml-0.5">✦</span>
                        </span>
                    </div>
                </Link>

                {/* 2. Search Section (Primary Focus) */}
                <form
                    onSubmit={handleSearch}
                    className="hidden md:flex flex-1 max-w-2xl relative"
                >
                    <input
                        type="text"
                        placeholder="Search for products, brands and more"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-10 px-4 pr-12 rounded-[2px] bg-primary-50 border border-transparent focus:border-primary-500 focus:bg-white text-sm font-medium outline-none transition-all placeholder:text-gray-400"
                    />
                    <button type="submit" className="absolute right-0 top-0 h-10 w-12 flex items-center justify-center text-primary-600">
                        <Search size={20} />
                    </button>
                </form>

                {/* 3. Actions & Navigation */}
                <div className="flex items-center gap-6">
                    {/* Login Button (If not logged in) */}
                    {!isLoggedIn && (
                        <Link
                            to="/login"
                            className="hidden lg:block px-8 py-1.5 bg-white border border-gray-200 text-primary-600 font-bold text-sm rounded-[2px] hover:bg-primary-600 hover:text-white hover:border-transparent transition-all"
                        >
                            Login
                        </Link>
                    )}

                    {/* Nav Items */}
                    <div className="hidden lg:flex items-center gap-6 text-sm font-bold text-gray-900">
                        <Link to="/home" className="hover:text-primary-600 whitespace-nowrap">Home</Link>
                        <Link to="/category/fashion" className="hover:text-primary-600 whitespace-nowrap">Fashion</Link>
                        <Link to="/category/electronics" className="hover:text-primary-600 whitespace-nowrap">Electronics</Link>
                    </div>

                    {/* Icons */}
                    <div className="flex items-center gap-5">
                        <button
                            onClick={onCartClick || (() => navigate('/cart'))}
                            className="flex items-center gap-2 hover:text-primary-600 font-bold text-sm"
                        >
                            <div className="relative">
                                <ShoppingCart size={20} />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border border-white">
                                        {cartItemCount}
                                    </span>
                                )}
                            </div>
                            <span className="hidden xl:inline">Cart</span>
                        </button>

                        <button
                            onClick={onWishlistClick || (() => navigate('/wishlist'))}
                            className="hover:text-primary-600"
                        >
                            <Heart size={20} />
                        </button>

                        {isLoggedIn && (
                            <Link to="/dashboard" className="hover:text-primary-600">
                                <User size={20} />
                            </Link>
                        )}

                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden"
                        >
                            <Menu size={24} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
                    <div className="absolute top-0 right-0 w-[80%] max-w-sm h-full bg-white shadow-xl p-4" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <span className="font-bold text-lg">Menu</span>
                            <button onClick={() => setMobileMenuOpen(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <Link to="/login" className="block w-full py-2.5 bg-primary-600 text-white text-center font-bold rounded-[2px]">
                                Login / Signup
                            </Link>
                            <nav className="flex flex-col gap-2">
                                {navLinks.map(({ path, name, icon: Icon }) => (
                                    <Link key={path} to={path} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg text-gray-700 font-medium">
                                        <Icon size={18} />
                                        {name}
                                    </Link>
                                ))}
                            </nav>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
