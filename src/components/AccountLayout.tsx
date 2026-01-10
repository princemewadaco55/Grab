import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingBag,
    Heart,
    MapPin,
    CreditCard,
    User,
    Bell,
    LogOut,
    Crown
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { useCart } from '../hooks/useCart';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';

interface AccountLayoutProps {
    children: ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        avatar_url: ""
    });

    useEffect(() => {
        const getProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setProfile({
                    name: user.user_metadata?.full_name || "User",
                    email: user.email || "",
                    avatar_url: user.user_metadata?.avatar_url || ""
                });
            }
        };
        getProfile();
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const navigationItems = [
        { icon: LayoutDashboard, label: 'Overview', path: '/dashboard' },
        { icon: ShoppingBag, label: 'Orders', path: '/orders' },
        { icon: Heart, label: 'Wishlist', path: '/wishlist' },
        { icon: MapPin, label: 'Addresses', path: '/addresses' },
        { icon: CreditCard, label: 'Payment Methods', path: '/saved-cards' },
        { icon: Crown, label: 'Grab Plus', path: '/subscriptions' },
        { icon: User, label: 'Profile Settings', path: '/profile' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
    ];

    return (
        <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-[120px] lg:h-[140px]" />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar Navigation */}
                    <div className="lg:w-72 shrink-0 space-y-6">
                        {/* User Snippet */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                                {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-lg font-bold text-gray-400">
                                        {profile.name.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-gray-900 truncate">{profile.name}</h3>
                                <p className="text-xs text-gray-500 truncate">{profile.email}</p>
                            </div>
                        </div>

                        {/* Navigation Links */}
                        <nav className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-sm font-medium text-gray-600">
                            {navigationItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.label}
                                        to={item.path}
                                        className={`flex items-center gap-3 px-6 py-4 transition-colors hover:bg-gray-50 ${isActive
                                            ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                                            : 'border-l-4 border-transparent'
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <button
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-3 px-6 py-4 text-red-600 transition-colors hover:bg-red-50 border-l-4 border-transparent"
                            >
                                <LogOut className="w-5 h-5" />
                                Sign Out
                            </button>
                        </nav>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 min-w-0">
                        {children}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
