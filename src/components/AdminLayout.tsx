import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    LogOut,
    Home,
    Menu,
    X,
    Truck,
    Ticket,
    Crown
} from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../supabase';

interface AdminLayoutProps {
    children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        { name: 'Products', path: '/admin/products', icon: Package },
        { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
        { name: 'Coupons', path: '/admin/coupons', icon: Ticket },
        { name: 'Subscriptions', path: '/admin/subscriptions', icon: Crown },
        { name: 'Users', path: '/admin/users', icon: Users },
        { name: 'Delivery Panel', path: '/delivery', icon: Truck },
    ];

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const isActive = (path: string) => {
        if (path === '/admin') {
            return location.pathname === '/admin';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex">
            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex lg:flex-col lg:w-[280px] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] z-10">
                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <div className="h-[50px] w-[50px] rounded-full bg-yellow-100 flex items-center justify-center overflow-hidden">
                        <img
                            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/profile-pic-male_4811a1.svg"
                            alt="Admin"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div>
                        <div className="text-[12px] text-gray-500">Hello,</div>
                        <div className="font-bold text-gray-900 text-[16px]">Admin User</div>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-4 px-6 py-4 transition-colors border-b border-gray-50 ${isActive(item.path)
                                ? 'text-[#2874f0] bg-[#f5faff] font-medium'
                                : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            <item.icon size={20} className={isActive(item.path) ? 'text-[#2874f0]' : 'text-[#2874f0]'} />
                            <span className="text-[16px]">{item.name}</span>
                        </Link>
                    ))}
                    <div className="border-t border-gray-100"></div>
                    <Link
                        to="/"
                        className="flex items-center gap-4 px-6 py-4 text-gray-500 hover:bg-gray-50 transition-colors border-b border-gray-50"
                    >
                        <Home size={20} className="text-[#2874f0]" />
                        <span className="text-[16px]">Back to Store</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-6 py-4 text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                        <LogOut size={20} className="text-[#2874f0]" />
                        <span className="text-[16px]">Logout</span>
                    </button>
                </nav>
            </aside>

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <>
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="fixed inset-y-0 left-0 w-[280px] bg-white z-50 lg:hidden flex flex-col shadow-lg">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-[40px] w-[40px] rounded-full bg-yellow-100 flex items-center justify-center overflow-hidden">
                                    <img
                                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/profile-pic-male_4811a1.svg"
                                        alt="Admin"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="font-bold text-gray-900">Admin Panel</div>
                            </div>
                            <button onClick={() => setSidebarOpen(false)}>
                                <X size={24} className="text-gray-500" />
                            </button>
                        </div>

                        <nav className="flex-1 overflow-y-auto">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-4 px-6 py-4 transition-colors border-b border-gray-50 ${isActive(item.path)
                                        ? 'text-[#2874f0] bg-[#f5faff] font-medium'
                                        : 'text-gray-500 hover:bg-gray-50'
                                        }`}
                                >
                                    <item.icon size={20} className={isActive(item.path) ? 'text-[#2874f0]' : 'text-[#2874f0]'} />
                                    <span className="text-[16px]">{item.name}</span>
                                </Link>
                            ))}
                            <Link
                                to="/"
                                className="flex items-center gap-4 px-6 py-4 text-gray-500 hover:bg-gray-50 transition-colors border-b border-gray-50"
                            >
                                <Home size={20} className="text-[#2874f0]" />
                                <span className="text-[16px]">Back to Store</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-4 px-6 py-4 text-gray-500 hover:bg-gray-50 transition-colors"
                            >
                                <LogOut size={20} className="text-[#2874f0]" />
                                <span className="text-[16px]">Logout</span>
                            </button>
                        </nav>
                    </aside>
                </>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Bar - Mobile Only */}
                <header className="bg-white border-b border-gray-200 px-4 py-3 lg:hidden">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 rounded-sm hover:bg-gray-50"
                        >
                            <Menu size={24} className="text-[#2874f0]" />
                        </button>
                        <h2 className="text-[16px] font-medium text-gray-900">
                            {navItems.find(item => isActive(item.path))?.name || 'Admin Panel'}
                        </h2>
                        <div className="w-8"></div> {/* Spacer for center alignment */}
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
                    <div className="mx-auto max-w-[1200px]">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
