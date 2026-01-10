import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Tag, Crown, Gift, LogOut, Menu, X, ChevronRight, Bell, Search } from 'lucide-react';
import { supabase } from '../supabase';
import { motion, AnimatePresence } from 'framer-motion';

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
        <div className="min-h-screen bg-[#F8FAFC] flex selection:bg-primary-500/20">
            {/* Mobile Overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                className={`fixed lg:sticky top-0 h-screen z-50 w-72 bg-white/80 backdrop-blur-xl border-r border-white/50 shadow-xl lg:shadow-none lg:translate-x-0`}
                variants={{
                    open: { x: 0 },
                    closed: { x: '-100%' }
                }}
                initial="closed"
                animate={sidebarOpen ? "open" : (window.innerWidth >= 1024 ? "open" : "closed")}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            >
                <div className="h-full flex flex-col p-6">
                    {/* Logo */}
                    <Link to="/admin" className="flex items-center gap-3 px-2 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <span className="text-white font-black text-xl">G</span>
                        </div>
                        <div>
                            <span className="font-extrabold text-xl text-slate-800 tracking-tight">Grab</span>
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest -mt-1">Admin Portal</span>
                        </div>
                    </Link>

                    {/* Nav */}
                    <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar py-2">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className="block group"
                                >
                                    <div className={`relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${isActive
                                        ? 'bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/10'
                                        : 'text-slate-500 hover:bg-white hover:text-slate-700 hover:shadow-sm'
                                        }`}>
                                        <item.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                        <div className="flex-1">
                                            <span className={`text-sm font-bold ${isActive ? 'text-slate-900' : ' group-hover:text-slate-900'}`}>{item.label}</span>
                                        </div>
                                        {isActive && (
                                            <motion.div
                                                layoutId="active-nav"
                                                className="absolute left-0 w-1 h-8 bg-primary-600 rounded-r-full"
                                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                            />
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer / Logout */}
                    <div className="pt-6 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-3.5 text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-2xl transition-all duration-200 group"
                        >
                            <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-white/50 sticky top-0 z-30 px-6 lg:px-10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 tracking-tight">{currentPage.label}</h1>
                            <p className="text-xs font-medium text-slate-500">{currentPage.desc}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Search Bar - hidden on mobile */}
                        <div className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-slate-100/50 rounded-full border border-transparent focus-within:border-primary-200 focus-within:bg-white transition-all w-64">
                            <Search className="w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="bg-transparent border-none text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:ring-0 w-full p-0"
                            />
                        </div>

                        <button className="p-2.5 text-slate-500 hover:bg-white hover:text-primary-600 hover:shadow-lg hover:shadow-primary-500/10 rounded-full transition-all relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
                        </button>

                        <div className="h-8 w-[1px] bg-slate-200 mx-1" />

                        <div className="flex items-center gap-3 pl-1">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-900">Admin User</p>
                                <p className="text-xs font-semibold text-slate-400">Super Admin</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-100 to-indigo-100 flex items-center justify-center border-2 border-white shadow-sm">
                                <span className="text-primary-700 font-black text-sm">AU</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 scroll-smooth">
                    <div className="max-w-7xl mx-auto space-y-8 pb-10">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
