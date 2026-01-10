import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, Heart, Home } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { supabase } from '../supabase';

interface HeaderProps {
    cartItemCount?: number;
}

import { useCartAnimation } from '../context/CartAnimationContext';

export default function Header({ cartItemCount = 0 }: HeaderProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [suggestions, setSuggestions] = useState<{ id: string, name: string, image: string, price: number }[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const { cartIconRef, isCartAnimating } = useCartAnimation();
    const displayCount = cartItemCount || itemCount;

    // Handle click outside to close suggestions
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Fetch suggestions debounced
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchQuery.trim().length >= 2) {
                const { data } = await supabase
                    .from('products')
                    .select('id, name, image, price')
                    .ilike('name', `%${searchQuery}%`)
                    .limit(5);

                if (data) {
                    setSuggestions(data);
                    setShowSuggestions(true);
                }
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            const params = new URLSearchParams();
            params.append('q', searchQuery);
            if (selectedCategory) {
                params.append('category', selectedCategory);
            }
            navigate(`/search?${params.toString()}`);
            setSearchQuery('');
            setSelectedCategory('');
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (suggestion: { id: string, name: string }) => {
        navigate(`/product/${suggestion.id}`);
        setSearchQuery('');
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const categories = [
        { name: 'Electronics', path: '/category/electronics' },
        { name: 'Fashion', path: '/category/fashion' },
        { name: 'Home & Kitchen', path: '/category/home' },
        { name: 'Deals', path: '/search?q=deals', special: true },
    ];

    // Helper to highlight text safely
    const highlightText = (text: string, query: string) => {
        if (!query) return text;
        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return parts.map((part, index) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <span key={index} className="font-bold text-gray-900">{part}</span>
            ) : (
                <span key={index}>{part}</span>
            )
        );
    };


    return (
        <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">


            {/* Main Header - Centered Layout */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between py-4">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-white font-black text-xl">G</span>
                        </div>
                        <span className="text-2xl font-black text-gray-900">GRAB</span>
                    </Link>

                    {/* Redesigned Modern Search Bar */}
                    <div className="hidden md:flex flex-1 max-w-2xl mx-auto" ref={searchRef}>
                        <form onSubmit={handleSearch} className="w-full relative">
                            <div className="relative flex items-center z-10">
                                <div className="absolute left-0 top-0 bottom-0 pl-2">
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="h-full bg-transparent text-sm font-medium text-gray-600 focus:outline-none border-r border-gray-200 pr-2 cursor-pointer hover:text-blue-600 transition-colors"
                                    >
                                        <option value="">All Categories</option>
                                        {['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports'].map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onFocus={() => { if (searchQuery.length >= 2 && suggestions.length > 0) setShowSuggestions(true); }}
                                    placeholder="Search for products..."
                                    className="w-full h-14 pl-36 pr-32 bg-gray-100 text-sm text-gray-900 placeholder-gray-500 rounded-xl border-2 border-transparent focus:border-blue-500 focus:bg-white focus:outline-none transition-all"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
                                >
                                    Search
                                </button>
                            </div>

                            {/* Search Suggestions Dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                                    {suggestions.map((suggestion) => (
                                        <button
                                            key={suggestion.id}
                                            type="button"
                                            onClick={() => handleSuggestionClick(suggestion)}
                                            className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-4 transition-colors border-b border-gray-50 last:border-0"
                                        >
                                            <img
                                                src={suggestion.image || 'https://via.placeholder.com/40'}
                                                alt=""
                                                className="w-10 h-10 rounded-lg object-contain bg-white border border-gray-100"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-700 truncate">
                                                    {highlightText(suggestion.name, searchQuery)}
                                                </p>
                                                <p className="text-xs text-blue-600 font-bold mt-0.5">
                                                    ₹{suggestion.price.toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-6">
                        {/* Home Button */}
                        <Link
                            to="/"
                            className="hidden sm:flex flex-col items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors"
                        >
                            <Home className="w-6 h-6" />
                            <span className="text-xs font-semibold">Home</span>
                        </Link>

                        {/* Wishlist - Now visible on mobile */}
                        <Link
                            to="/wishlist"
                            className="flex flex-col items-center gap-1 text-gray-700 hover:text-red-600 transition-colors group"
                        >
                            <Heart className="w-6 h-6 group-hover:fill-current" />
                            <span className="text-xs font-semibold hidden sm:block">Wishlist</span>
                        </Link>

                        {/* Cart */}
                        <button
                            onClick={() => navigate('/cart')}
                            className="relative flex flex-col items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors group"
                        >
                            <div
                                ref={cartIconRef}
                                className={`relative transition-all duration-300 ${isCartAnimating ? 'scale-150 rotate-12 text-blue-600' : ''}`}
                            >
                                <ShoppingCart className="w-6 h-6" />
                                {displayCount > 0 && (
                                    <span className="absolute -top-2 -right-2 min-w-[20px] h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center px-1.5">
                                        {displayCount > 9 ? '9+' : displayCount}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-semibold hidden sm:block">Cart</span>
                        </button>

                        {/* Profile */}
                        <Link
                            to="/dashboard"
                            className="hidden sm:flex flex-col items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors"
                        >
                            <User className="w-6 h-6" />
                            <span className="text-xs font-semibold">Account</span>
                        </Link>

                        {/* Mobile Menu */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden pb-4 border-t border-gray-200 mt-2">
                        {/* Mobile Search */}
                        <form onSubmit={handleSearch} className="py-3">
                            <div className="flex items-center bg-gray-100 rounded-lg overflow-hidden">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search..."
                                    className="flex-1 px-4 py-2.5 bg-transparent text-sm focus:outline-none"
                                />
                                <button type="submit" className="px-4 py-2.5 bg-blue-600 text-white">
                                    <Search className="w-4 h-4" />
                                </button>
                            </div>
                        </form>

                        {/* Mobile Navigation Links */}
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                <Home className="w-5 h-5 text-gray-600" />
                                <span className="font-semibold text-gray-700">Home</span>
                            </Link>
                            <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                <Heart className="w-5 h-5 text-gray-600" />
                                <span className="font-semibold text-gray-700">Wishlist</span>
                            </Link>
                            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                <User className="w-5 h-5 text-gray-600" />
                                <span className="font-semibold text-gray-700">Account</span>
                            </Link>
                            <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                                <ShoppingCart className="w-5 h-5 text-gray-600" />
                                <span className="font-semibold text-gray-700">Cart</span>
                            </Link>
                        </div>

                        {/* Mobile Categories */}
                        <div className="space-y-1">
                            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Categories</p>
                            {categories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={cat.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`block px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${cat.special
                                        ? 'text-red-600 hover:bg-red-50'
                                        : 'text-gray-700 hover:bg-gray-100'
                                        }`}
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
