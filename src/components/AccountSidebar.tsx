import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Package, Power, Folder, ChevronRight, ChevronDown, ChevronUp, Wallet } from 'lucide-react';
import { supabase } from '../supabase';
import { useState } from 'react';

interface AccountSidebarProps {
    user: any;
}

export default function AccountSidebar({ user }: AccountSidebarProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const isActive = (path: string) => location.pathname === path;

    const sections = [
        {
            type: 'link',
            icon: Package,
            label: 'MY ORDERS',
            path: '/orders',
            hasArrow: true
        },
        {
            type: 'group',
            icon: User,
            label: 'ACCOUNT SETTINGS',
            items: [
                { label: 'Profile Information', path: '/profile' },
                { label: 'Manage Addresses', path: '/addresses' },
                { label: 'PAN Card Information', path: '/pan-card' },
            ]
        },
        {
            type: 'group',
            icon: Wallet,
            label: 'PAYMENTS',
            items: [
                { label: 'Gift Cards', path: '/gift-cards' },
                { label: 'Saved UPI', path: '/saved-upi' },
                { label: 'Saved Cards', path: '/saved-cards' },
            ]
        },
        {
            type: 'group',
            icon: Folder,
            label: 'MY STUFF',
            items: [
                { label: 'My Subscriptions', path: '/subscriptions' },
                { label: 'My Coupons', path: '/coupons' },
                { label: 'My Reviews & Ratings', path: '/reviews' },
                { label: 'All Notifications', path: '/notifications' },
                { label: 'My Wishlist', path: '/wishlist' },
            ]
        }
    ];

    return (
        <aside className="w-full lg:w-[280px] flex-shrink-0 space-y-4 lg:sticky lg:top-[96px] lg:self-start">
            {/* User Greeting Card */}
            <div className="bg-white p-3 shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded-[2px] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="h-[50px] w-[50px] rounded-full bg-yellow-100 flex items-center justify-center overflow-hidden">
                        <img
                            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/profile-pic-male_4811a1.svg"
                            alt="Profile"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div>
                        <div className="text-[12px] text-gray-900">Hello,</div>
                        <div className="font-bold text-gray-900 text-[16px]">{user?.user_metadata?.full_name || "Flipkart User"}</div>
                    </div>
                </div>
                {/* Mobile Toggle */}
                <button
                    className="lg:hidden text-gray-500"
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                >
                    {isMobileOpen ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
            </div>

            {/* Navigation Menu */}
            <div className={`bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded-[2px] overflow-hidden ${isMobileOpen ? 'block' : 'hidden lg:block'}`}>

                {sections.map((section, index) => (
                    <div key={index} className="border-b border-gray-100 last:border-0">
                        {section.type === 'link' ? (
                            <Link
                                to={section.path!}
                                className={`flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors group ${isActive(section.path!) ? 'text-[#2874f0] bg-[#f5faff]' : 'text-gray-500'}`}
                            >
                                <div className="flex items-center gap-4">
                                    <section.icon size={20} className={`${isActive(section.path!) ? 'text-[#2874f0]' : 'text-[#2874f0]'} fill-current`} />
                                    <span className={`font-bold text-[14px] uppercase ${isActive(section.path!) ? 'text-[#2874f0]' : 'text-gray-500'}`}>
                                        {section.label}
                                    </span>
                                </div>
                                {section.hasArrow && <ChevronRight size={18} className="text-gray-400" />}
                            </Link>
                        ) : (
                            <div className="py-2">
                                <div className="px-6 py-3 flex items-center gap-4 text-gray-500">
                                    <section.icon size={20} className="text-[#2874f0] fill-current" />
                                    <span className="font-bold uppercase text-[12px] text-gray-500 tracking-wide">{section.label}</span>
                                </div>
                                <div className="flex flex-col">
                                    {section.items?.map((item) => (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`py-3 pl-[60px] pr-4 text-[14px] hover:bg-[#f5faff] hover:text-[#2874f0] transition-colors ${isActive(item.path) ? 'text-[#2874f0] bg-[#f5faff] font-medium' : 'text-gray-900'}`}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {/* Logout */}
                <div className="border-t border-gray-100">
                    <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group text-left px-6">
                        <Power size={20} className="text-[#2874f0] fill-current" />
                        <span className="font-bold text-gray-500 group-hover:text-[#2874f0] uppercase text-[14px]">Logout</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
