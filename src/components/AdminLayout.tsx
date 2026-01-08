import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Tag, Crown, Gift, LogOut, Menu, X, ChevronRight, Bell } from 'lucide-react';
import { supabase } from '../supabase';

interface AdminLayoutProps {
    children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin', desc: 'Overview & stats' },
        { icon: Package, label: 'Products', path: '/admin/products', desc: 'Manage inventory' },
        { icon: ShoppingCart, label: 'Orders', path: '/admin/orders', desc: 'Process orders' },
        { icon: Users, label: 'Customers', path: '/admin/users', desc: 'User management' },
        { icon: Tag, label: 'Coupons', path: '/admin/coupons', desc: 'Discounts & offers' },
        { icon: Gift, label: 'Gift Cards', path: '/admin/gift-cards', desc: 'Manage Vouchers' },
        { icon: Crown, label: 'Subscriptions', path: '/admin/subscriptions', desc: 'Premium plans' },
    ];

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const currentPage = navItems.find(item => item.path === location.pathname) || navItems[0];

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
                        <Link to="/admin" className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center shadow-md">
                                <span className="text-white font-bold">G</span>
                            </div>
                            <div>
                                <span className="font-bold text-slate-800">Grab</span>
                                <span className="text-xs text-primary-600 font-semibold ml-1.5 bg-primary-50 px-1.5 py-0.5 rounded">Admin</span>
                            </div>
                        </Link>
                        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Nav */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">Main Menu</p>
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md'
                                        : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <div className="flex-1">
                                        <span>{item.label}</span>
                                        {!isActive && <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>}
                                    </div>
                                    {isActive && <ChevronRight className="w-4 h-4" />}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout */}
                    <div className="p-4 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">{currentPage.label}</h1>
                            <p className="text-xs text-slate-500 hidden sm:block">{currentPage.desc}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                        </button>
                        <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center">
                            <span className="text-primary-600 font-bold text-sm">A</span>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 p-6 sm:p-8 lg:p-10 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
