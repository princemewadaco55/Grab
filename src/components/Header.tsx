import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import NotificationBell from './NotificationBell';
import { useTranslation } from 'react-i18next';

interface HeaderProps {
    cartItemCount?: number;
    onCartClick?: () => void;
}

export default function Header({ cartItemCount = 0, onCartClick }: HeaderProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const displayCount = cartItemCount || itemCount;

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    const categories = [
        { name: 'Electronics', path: '/category/electronics' },
        { name: 'Fashion', path: '/category/fashion' },
        { name: 'Home', path: '/category/home' },
        { name: 'Beauty', path: '/category/beauty' },
        { name: 'Sports', path: '/category/sports' },
    ];

    const { t, i18n } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
            {/* Top Promo Bar */}
            <div className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 text-white text-center py-2.5 px-4">
                <p className="text-sm font-medium tracking-wide">
                    🎉 Free Shipping on orders over ₹499 | Use code: <span className="font-bold">GRAB10</span> for 10% off
                </p>
            </div>

            {/* Main Header */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-18">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 flex-shrink-0">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg">
                            <span className="text-white font-extrabold text-xl">G</span>
                        </div>
                        <span className="font-extrabold text-2xl text-gray-900 hidden sm:block tracking-tight">
                            Grab
                        </span>
                    </Link>

                    {/* Search - Desktop */}
                    <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl mx-8 lg:mx-12">
                        <div className="relative w-full">
                            <input
                                type="text"
                                placeholder={t('search_placeholder')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-12 pl-5 pr-14 bg-gray-50 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-primary-400 focus:bg-white transition-all"
                            />
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary-500 hover:bg-primary-600 rounded-lg flex items-center justify-center text-white transition-colors"
                            >
                                <Search className="w-5 h-5" />
                            </button>
                        </div>
                    </form>

                    {/* Actions */}
                    <div className="flex items-center gap-1 sm:gap-2">
                        {/* Language Switcher */}
                        <div className="hidden sm:flex items-center gap-1 mr-2 bg-gray-50 rounded-lg p-1">
                            <button
                                onClick={() => changeLanguage('en')}
                                className={`px-2 py-1 text-xs font-bold rounded ${i18n.language === 'en' ? 'bg-white shadow text-primary-600' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                EN
                            </button>
                            <button
                                onClick={() => changeLanguage('hi')}
                                className={`px-2 py-1 text-xs font-bold rounded ${i18n.language === 'hi' ? 'bg-white shadow text-primary-600' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                HI
                            </button>
                        </div>
                        {/* Notification Bell */}
                        <div className="flex flex-col items-center justify-center w-12 h-14 text-gray-600 hover:text-primary-600 rounded-xl transition-colors">
                            <NotificationBell />
                            {/* <span className="text-xs font-medium mt-1 hidden sm:block">Updates</span> */}
                        </div>

                        <Link
                            to="/wishlist"
                            className="flex flex-col items-center justify-center w-16 h-14 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                            title="Wishlist"
                        >
                            <Heart className="w-6 h-6" />
                            <span className="text-xs font-medium mt-1 hidden sm:block">{t('wishlist')}</span>
                        </Link>

                        <button
                            onClick={onCartClick || (() => navigate('/cart'))}
                            className="relative flex flex-col items-center justify-center w-16 h-14 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                            title="Cart"
                        >
                            <ShoppingCart className="w-6 h-6" />
                            <span className="text-xs font-medium mt-1 hidden sm:block">{t('cart')}</span>
                            {displayCount > 0 && (
                                <span className="absolute top-1 right-2 min-w-[20px] h-[20px] px-1.5 bg-accent-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
                                    {displayCount > 9 ? '9+' : displayCount}
                                </span>
                            )}
                        </button>

                        <Link
                            to="/profile"
                            className="flex flex-col items-center justify-center w-16 h-14 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                            title="Account"
                        >
                            <User className="w-6 h-6" />
                            <span className="text-xs font-medium mt-1 hidden sm:block">{t('profile')}</span>
                        </Link>

                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="md:hidden flex items-center justify-center w-12 h-12 text-gray-600 hover:bg-gray-100 rounded-xl ml-1"
                        >
                            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Category Navigation - Desktop - MORE SPACIOUS */}
                <nav className="hidden md:block border-t border-gray-100">
                    <div className="flex items-center py-3 overflow-x-auto scrollbar-hide">
                        <Link
                            to="/category/all"
                            className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-full transition-colors whitespace-nowrap mr-3"
                        >
                            All Categories
                            <ChevronDown className="w-4 h-4" />
                        </Link>

                        <div className="flex items-center gap-2">
                            {categories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={cat.path}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-full transition-colors whitespace-nowrap"
                                >
                                    {cat.name}
                                </Link>
                            ))}
                            <Link
                                to="/search?q=deals"
                                className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 rounded-full transition-colors whitespace-nowrap shadow-sm"
                            >
                                🔥 Hot Deals
                            </Link>
                        </div>
                    </div>
                </nav>

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="md:hidden py-3 border-t border-gray-100">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-12 pl-5 pr-12 bg-gray-50 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-primary-400"
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center text-white"
                        >
                            <Search className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
                    <nav className="px-6 py-5">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                            Categories
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {categories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={cat.path}
                                    onClick={() => setMobileOpen(false)}
                                    className="px-4 py-3 text-sm text-gray-700 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-xl font-medium text-center"
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </div>

                        <div className="border-t border-gray-100 my-5" />

                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                            Account
                        </p>
                        <div className="space-y-2">
                            <Link to="/orders" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-gray-700 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-xl font-medium">
                                My Orders
                            </Link>
                            <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-gray-700 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-xl font-medium">
                                Wishlist
                            </Link>
                            <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm text-gray-700 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-xl font-medium">
                                Account Settings
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
