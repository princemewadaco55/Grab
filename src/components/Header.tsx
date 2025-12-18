import { Heart, ShoppingCart, User, Menu, X, Search, Smartphone, Shirt, ShoppingBag, Home as HomeIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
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
    const [isScrolled, setIsScrolled] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsLoggedIn(!!session);
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            subscription.unsubscribe();
        };
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setMobileMenuOpen(false);
        }
    };

    const navLinks = [
        { name: 'Home', path: '/', icon: HomeIcon },
        { name: 'Electronics', path: '/category/electronics', icon: Smartphone },
        { name: 'Fashion', path: '/category/fashion', icon: Shirt },
        { name: 'Groceries', path: '/category/groceries', icon: ShoppingBag },
    ];

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-500 ${isScrolled ? 'py-2' : 'py-4'
                }`}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className={`relative flex items-center justify-between rounded-[2rem] px-6 py-3 transition-all duration-500 ${isScrolled
                    ? 'glass-morphism shadow-premium'
                    : 'bg-white/40 backdrop-blur-sm border border-white/20'
                    }`}>
                    {/* Logo */}
                    <Link to="/" className="flex items-center group relative z-10">
                        <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-400 text-white shadow-lg mr-3 group-hover:rotate-12 transition-transform">
                            <ShoppingBag size={20} />
                        </div>
                        <h1 className="text-2xl font-black bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent hidden sm:block">
                            Grab
                        </h1>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-3">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`group flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 border-2 ${isActive
                                        ? 'bg-primary-50 border-primary-100 text-primary-600 shadow-sm'
                                        : 'bg-white/50 border-transparent text-gray-500 hover:text-primary-500 hover:bg-white hover:border-gray-100 hover:shadow-md active:scale-95'
                                        }`}
                                >
                                    <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500'
                                        }`}>
                                        <Icon size={14} />
                                    </div>
                                    <span className="whitespace-nowrap">{link.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Search Bar - Desktop */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden md:flex max-w-[280px] lg:max-w-xs flex-1 items-center px-4"
                    >
                        <div className="relative w-full group">
                            <Search
                                size={16}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors"
                            />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-2xl bg-gray-100/50 py-2.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:bg-white focus:ring-4 focus:ring-primary-100 border border-transparent focus:border-primary-200"
                            />
                        </div>
                    </form>

                    {/* Actions */}
                    <div className="flex items-center gap-2 relative z-10">
                        {/* Wishlist */}
                        <button
                            onClick={onWishlistClick || (() => navigate('/wishlist'))}
                            className="p-2.5 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all active:scale-90"
                            aria-label="Wishlist"
                        >
                            <Heart size={20} />
                        </button>

                        {/* Cart */}
                        <button
                            onClick={onCartClick}
                            className="relative p-2.5 rounded-xl text-gray-500 hover:text-primary-600 hover:bg-primary-50 transition-all active:scale-90"
                            aria-label="Shopping cart"
                        >
                            <ShoppingCart size={20} />
                            {cartItemCount > 0 && (
                                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-500 text-[10px] font-black text-white ring-2 ring-white">
                                    {cartItemCount > 9 ? '9+' : cartItemCount}
                                </span>
                            )}
                        </button>

                        {/* User Dashboard */}
                        <Link
                            to="/dashboard"
                            className="p-2.5 rounded-xl text-gray-500 hover:text-primary-600 hover:bg-primary-50 transition-all active:scale-90"
                            aria-label="User account"
                        >
                            <User size={20} />
                        </Link>

                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-2.5 rounded-xl text-gray-500 hover:bg-gray-100 transition-all active:scale-90"
                            aria-label="Menu"
                        >
                            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`fixed inset-x-0 top-0 z-[-1] transition-all duration-500 ease-spring ${mobileMenuOpen ? 'translate-y-0 opacity-100 h-screen' : '-translate-y-full opacity-0'
                }`}>
                <div className="bg-white pt-24 px-6 pb-12 shadow-2xl rounded-b-[3rem]">
                    <nav className="flex flex-col gap-2">
                        {navLinks.map((link, idx) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className="flex items-center gap-4 p-4 rounded-2xl text-lg font-bold text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-all"
                                    onClick={() => setMobileMenuOpen(false)}
                                    style={{ transitionDelay: `${idx * 50}ms` }}
                                >
                                    <div className="p-2 bg-gray-100 rounded-xl text-gray-400 group-hover:text-primary-500 group-hover:bg-primary-50 transition-colors">
                                        <Icon size={20} />
                                    </div>
                                    {link.name}
                                </Link>
                            );
                        })}

                        <div className="mt-8 pt-8 border-t border-gray-100">
                            <Link
                                to={isLoggedIn ? "/profile" : "/login"}
                                className="btn-premium flex items-center justify-center"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {isLoggedIn ? 'Manage Account' : 'Login / Signup'}
                            </Link>
                        </div>
                    </nav>
                </div>
                <div
                    className="absolute inset-x-0 bottom-0 top-[400px] bg-black/20 backdrop-blur-sm"
                    onClick={() => setMobileMenuOpen(false)}
                ></div>
            </div>
        </header>
    );
}

