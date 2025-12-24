import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Truck,
    Package,
    CheckCircle,
    LogOut,
    Home,
    Menu,
    X
} from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../supabase';

interface DeliveryLayoutProps {
    children: ReactNode;
}

export default function DeliveryLayout({ children }: DeliveryLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', path: '/delivery', icon: Truck },
        { name: 'Active Orders', path: '/delivery/orders', icon: Package },
        { name: 'History', path: '/delivery/history', icon: CheckCircle },
    ];

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const isActive = (path: string) => {
        if (path === '/delivery') {
            return location.pathname === '/delivery';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex">
            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex lg:flex-col lg:w-[280px] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] z-10">
                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <div className="h-[50px] w-[50px] rounded-full bg-blue-50 flex items-center justify-center overflow-hidden">
                        <Truck className="h-6 w-6 text-[#2874f0]" />
                    </div>
                    <div>
                        <div className="text-[12px] text-gray-500">Welcome,</div>
                        <div className="font-bold text-gray-900 text-[16px]">Delivery Partner</div>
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
                                <div className="h-[40px] w-[40px] rounded-full bg-blue-50 flex items-center justify-center overflow-hidden">
                                    <Truck className="h-5 w-5 text-[#2874f0]" />
                                </div>
                                <div className="font-bold text-gray-900">Delivery Panel</div>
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
                            {navItems.find(item => isActive(item.path))?.name || 'Delivery Panel'}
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
