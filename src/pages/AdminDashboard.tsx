import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Package,
    ShoppingCart,
    TrendingUp,
    Users,
    ArrowRight,
    Plus,
    Clock,
    ShoppingBag,
    Calendar,
    ChevronDown
} from 'lucide-react';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar
} from 'recharts';
import { motion } from 'framer-motion';
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/StatCard';
import { fetchAdminAnalytics } from '../services/adminService';
import type { AnalyticsData } from '../services/adminService';

const COLORS = ['#0D9488', '#0284C7', '#7C3AED', '#DB2777', '#EA580C'];

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function AdminDashboard() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState(7);

    useEffect(() => {
        loadData();
    }, [timeRange]);

    const loadData = async () => {
        setLoading(true);
        const result = await fetchAdminAnalytics(timeRange);
        setData(result);
        setLoading(false);
    };

    if (loading && !data) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    const avgOrderValue = data ? (data.totalOrders > 0 ? data.totalRevenue / data.totalOrders : 0) : 0;

    if (!data) return null;

    return (
        <AdminLayout>
            <motion.div
                className="space-y-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                {/* Welcome Header */}
                <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Analytics Overview</h2>
                        <p className="text-slate-500 mt-2 text-lg font-medium">Real-time performance metrics for your store</p>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/admin/products/new" className="btn btn-secondary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-sm hover:translate-y-[-2px] transition-transform">
                            <Plus className="w-5 h-5" />
                            <span className="font-bold">Add Product</span>
                        </Link>
                        <Link to="/admin/orders" className="btn btn-primary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 hover:translate-y-[-2px] transition-all">
                            <ShoppingBag className="w-5 h-5" />
                            <span className="font-bold">View Orders</span>
                        </Link>
                    </div>
                </motion.div>

                {/* Key Metrics Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Revenue"
                        value={`₹${data.totalRevenue.toLocaleString('en-IN')}`}
                        icon={TrendingUp}
                        color="from-teal-500 to-teal-600"
                        trend={{ value: 12, isPositive: true }}
                        delay={0.1}
                    />
                    <StatCard
                        title="Total Orders"
                        value={data.totalOrders}
                        icon={ShoppingCart}
                        color="from-blue-500 to-blue-600"
                        trend={{ value: 5, isPositive: true }}
                        delay={0.2}
                    />
                    <StatCard
                        title="Total Customers"
                        value={data.totalCustomers}
                        icon={Users}
                        color="from-purple-500 to-purple-600"
                        delay={0.3}
                    />
                    <StatCard
                        title="Avg Order Value"
                        value={`₹${Math.round(avgOrderValue).toLocaleString('en-IN')}`}
                        icon={Package}
                        color="from-pink-500 to-pink-600"
                        delay={0.4}
                    />
                </div>

                {/* Main Charts Section */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Revenue Trend Chart */}
                    <motion.div variants={item} className="lg:col-span-2 bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-sm relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">Revenue Trend</h3>
                                    <p className="text-sm font-semibold text-slate-400">Income over time</p>
                                </div>
                                <div className="relative">
                                    <select
                                        value={timeRange}
                                        onChange={(e) => setTimeRange(Number(e.target.value))}
                                        className="appearance-none bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 pl-4 pr-10 py-2.5 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-shadow cursor-pointer shadow-sm"
                                    >
                                        <option value={7}>Last 7 Days</option>
                                        <option value={30}>Last 30 Days</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="h-[350px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data.revenueTrend}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#0D9488" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis
                                            dataKey="date"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                                            tickFormatter={(value) => `₹${value / 1000}k`}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '16px',
                                                border: '1px solid rgba(255,255,255,0.5)',
                                                background: 'rgba(255,255,255,0.9)',
                                                backdropFilter: 'blur(8px)',
                                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                            }}
                                            formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="amount"
                                            stroke="#0D9488"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorRevenue)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </motion.div>

                    {/* Category Distribution */}
                    <motion.div variants={item} className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-sm relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                        <div className="relative z-10 h-full flex flex-col">
                            <h3 className="text-xl font-black text-slate-900 mb-2">Sales by Category</h3>
                            <p className="text-sm font-semibold text-slate-400 mb-6">Top performing categories</p>

                            <div className="flex-1 min-h-[250px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.categorySales}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {data.categorySales.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '16px',
                                                border: '1px solid rgba(255,255,255,0.5)',
                                                background: 'rgba(255,255,255,0.9)',
                                                backdropFilter: 'blur(8px)',
                                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                            }}
                                            formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Sales']}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="text-center">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Growth</p>
                                        <p className="text-2xl font-black text-slate-900">+24%</p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-6 space-y-3">
                                {data.categorySales.slice(0, 4).map((item, index) => (
                                    <div key={item.name} className="flex items-center justify-between group cursor-default">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full transition-transform group-hover:scale-125" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                            <span className="text-sm font-bold text-slate-600">{item.name}</span>
                                        </div>
                                        <span className="text-sm font-bold text-slate-900 group-hover:text-primary-600 transition-colors">₹{Math.round(item.value / 1000)}k</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Section: Recent Orders & Status Breakdown */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Recent Orders */}
                    <motion.div variants={item} className="lg:col-span-2 bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-white/40 overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                        <div className="p-8 border-b border-slate-100/50 flex items-center justify-between relative z-10">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Recent Orders</h3>
                                <p className="text-sm font-semibold text-slate-400">Latest transactions</p>
                            </div>
                            <Link to="/admin/orders" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 group bg-primary-50 px-4 py-2 rounded-xl transition-all hover:bg-primary-100">
                                View History
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                        <div className="overflow-x-auto relative z-10">
                            <table className="w-full">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Order ID</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Amount</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100/50">
                                    {data.recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-white/50 transition-colors group">
                                            <td className="py-5 px-8 font-bold text-slate-900 group-hover:text-primary-600 transition-colors">#{order.id.slice(0, 8).toUpperCase()}</td>
                                            <td className="py-5 px-8">
                                                <div className="flex items-center gap-2 text-slate-500">
                                                    <Calendar className="w-4 h-4" />
                                                    <span className="text-sm font-medium">{new Date(order.created_at).toLocaleDateString('en-IN')}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-8 font-black text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</td>
                                            <td className="py-5 px-8">
                                                <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                                    order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>

                    {/* Order Status Breakdown Chart */}
                    <motion.div variants={item} className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-sm relative overflow-hidden flex flex-col">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
                        <div className="relative z-10 flex-1 flex flex-col">
                            <h3 className="text-xl font-black text-slate-900 mb-2">Order Logistics</h3>
                            <p className="text-sm font-semibold text-slate-400 mb-8">Status distribution</p>

                            <div className="flex-1 w-full min-h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.statusBreakdown}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700 }}
                                            dy={10}
                                        />
                                        <YAxis axisLine={false} tickLine={false} hide />
                                        <Tooltip
                                            cursor={{ fill: '#F1F5F9' }}
                                            contentStyle={{
                                                borderRadius: '16px',
                                                border: '1px solid rgba(255,255,255,0.5)',
                                                background: 'rgba(255,255,255,0.9)',
                                                backdropFilter: 'blur(8px)',
                                            }}
                                        />
                                        <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={32}>
                                            {data.statusBreakdown.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={
                                                    entry.name === 'delivered' ? '#10B981' :
                                                        entry.name === 'pending' ? '#F59E0B' :
                                                            '#3B82F6'
                                                } />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-6 p-4 bg-amber-50 rounded-2xl flex items-center gap-4 border border-amber-100">
                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-amber-500">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-lg font-black text-slate-900">{data.statusBreakdown.find(s => s.name === 'pending')?.count || 0} Pending</p>
                                    <p className="text-xs text-amber-700 font-bold uppercase tracking-wide">Action Required</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </AdminLayout>
    );
}
