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
            setIsScrolled(window.scrollY > 10);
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
            className={`sticky top-0 z-40 transition-all duration-500 ease-in-out ${isScrolled ? 'py-2' : 'py-4'
                }`}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className={`relative flex items-center justify-between rounded-[2.5rem] px-6 py-3 transition-all duration-500 ${isScrolled
                    ? 'bg-white/80 backdrop-blur-2xl shadow-premium border border-white/40' // Enhanced Glass
                    : 'bg-white/30 backdrop-blur-md border border-white/20'
                    }`}>
                    {/* Logo */}
                    <Link to="/" className="flex items-center group relative z-10 p-1">
                        <div className="flex items-center justify-center h-10 w-10 rounded-2xl bg-gradient-to-br from-gray-900 to-gray-700 text-white shadow-lg mr-3 group-hover:rotate-12 transition-transform duration-500">
                            <ShoppingBag size={20} />
                        </div>
                        <h1 className="text-2xl font-black bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent hidden sm:block tracking-tight">
                            Grab
                        </h1>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-2">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`group flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 border border-transparent ${isActive
                                        ? 'bg-gray-900 text-white shadow-lg'
                                        : 'text-gray-500 hover:text-gray-900 hover:bg-white hover:shadow-md'
                                        }`}
                                >
                                    <Icon size={16} className={isActive ? 'text-primary-300' : 'group-hover:text-primary-600 transition-colors'} />
                                    <span className="whitespace-nowrap">{link.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Search Bar - Desktop */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden md:flex max-w-[240px] lg:max-w-xs flex-1 items-center px-4"
                    >
                        <div className="relative w-full group">
                            <Search
                                size={18}
                                className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-all duration-300 ${searchQuery ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}
                            />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-2xl bg-white/50 border border-transparent hover:parent-bg-white py-2.5 pl-11 pr-4 text-sm font-bold outline-none transition-all focus:bg-white focus:ring-4 focus:ring-gray-100 focus:border-gray-200 placeholder:text-gray-400 shadow-sm hover:shadow-md"
                            />
                        </div>
                    </form>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 relative z-10">
                        {/* Wishlist */}
                        <button
                            onClick={onWishlistClick || (() => navigate('/wishlist'))}
                            className="p-3 rounded-full hover:bg-white hover:shadow-md text-gray-500 hover:text-red-500 transition-all active:scale-95"
                            aria-label="Wishlist"
                        >
                            <Heart size={20} />
                        </button>

                        {/* Desktop Only Actions which are covered by Bottom Nav on Mobile */}
                        <div className="hidden md:flex items-center gap-1.5">
                            <button
                                onClick={onCartClick}
                                className="relative p-3 rounded-full hover:bg-white hover:shadow-md text-gray-500 hover:text-primary-600 transition-all active:scale-95"
                                aria-label="Shopping cart"
                            >
                                <ShoppingCart size={20} />
                                {cartItemCount > 0 && (
                                    <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] font-black text-white ring-2 ring-white animate-bounce-subtle">
                                        {cartItemCount > 9 ? '9+' : cartItemCount}
                                    </span>
                                )}
                            </button>

                            <Link
                                to="/dashboard"
                                className="p-3 rounded-full hover:bg-white hover:shadow-md text-gray-500 hover:text-primary-600 transition-all active:scale-95"
                                aria-label="User account"
                            >
                                <User size={20} />
                            </Link>
                        </div>

                        {/* Mobile Menu (Categories & More) */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-3 rounded-full hover:bg-white hover:shadow-md text-gray-500 transition-all active:scale-95"
                            aria-label="Menu"
                        >
                            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`fixed inset-x-0 top-0 z-[-1] transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${mobileMenuOpen ? 'translate-y-0 opacity-100 h-screen' : '-translate-y-full opacity-0'
                }`}>
                <div className="bg-white/95 backdrop-blur-3xl pt-28 px-6 pb-24 h-full flex flex-col">
                    {/* Mobile Search */}
                    <form onSubmit={handleSearch} className="mb-8">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="What are you looking for?"
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-primary-500 focus:bg-white h-14 rounded-2xl pl-12 pr-4 font-bold outline-none transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </form>

                    <nav className="flex flex-col gap-3">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Categories</p>
                        {navLinks.map((link, idx) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className="flex items-center gap-4 p-4 rounded-3xl bg-gray-50 border border-transparent hover:border-gray-200 hover:shadow-lg transition-all active:scale-98"
                                    onClick={() => setMobileMenuOpen(false)}
                                    style={{ transitionDelay: `${idx * 50}ms` }}
                                >
                                    <div className="p-3 bg-white rounded-2xl text-primary-600 shadow-sm">
                                        <Icon size={20} />
                                    </div>
                                    <span className="text-lg font-bold text-gray-800">{link.name}</span>
                                </Link>
                            );
                        })}

                        <div className="mt-8 border-t border-gray-100 pt-8">
                            <Link
                                to={isLoggedIn ? "/profile" : "/login"}
                                className="w-full gradient-primary p-5 rounded-3xl text-white font-black flex items-center justify-center shadow-xl active:scale-95 transition-transform"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {isLoggedIn ? 'Manage Account' : 'Login / Signup'}
                            </Link>
                        </div>
                    </nav>
                </div>
            </div>
        </header>
    );
}

