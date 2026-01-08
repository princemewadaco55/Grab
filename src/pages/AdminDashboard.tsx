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
    ShoppingBag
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
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/StatCard';
import { fetchAdminAnalytics } from '../services/adminService';
import type { AnalyticsData } from '../services/adminService';

const COLORS = ['#0D9488', '#0284C7', '#7C3AED', '#DB2777', '#EA580C'];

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
            <div className="space-y-10 pb-12">
                {/* Welcome Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Analytics Overview</h2>
                        <p className="text-slate-500 mt-2 text-lg">Real-time performance metrics for your store</p>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/admin/products/new" className="btn btn-secondary flex items-center gap-2 px-6 py-3">
                            <Plus className="w-5 h-5" />
                            Add Product
                        </Link>
                        <Link to="/admin/orders" className="btn btn-primary flex items-center gap-2 px-6 py-3">
                            <ShoppingBag className="w-5 h-5" />
                            View Orders
                        </Link>
                    </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Revenue"
                        value={`₹${data.totalRevenue.toLocaleString('en-IN')}`}
                        icon={TrendingUp}
                        color="from-teal-500 to-teal-600"
                        trend={{ value: 12, isPositive: true }}
                    />
                    <StatCard
                        title="Total Orders"
                        value={data.totalOrders}
                        icon={ShoppingCart}
                        color="from-blue-500 to-blue-600"
                        trend={{ value: 5, isPositive: true }}
                    />
                    <StatCard
                        title="Total Customers"
                        value={data.totalCustomers}
                        icon={Users}
                        color="from-purple-500 to-purple-600"
                    />
                    <StatCard
                        title="Avg Order Value"
                        value={`₹${Math.round(avgOrderValue).toLocaleString('en-IN')}`}
                        icon={Package}
                        color="from-pink-500 to-pink-600"
                    />
                </div>

                {/* Main Charts Section */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Revenue Trend Chart */}
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-soft p-8 border border-slate-100/50">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-slate-900">Revenue Trend</h3>
                            <select
                                value={timeRange}
                                onChange={(e) => setTimeRange(Number(e.target.value))}
                                className="bg-slate-50 border-none rounded-lg text-sm font-semibold text-slate-600 px-4 py-2 focus:ring-2 focus:ring-primary-500/20"
                            >
                                <option value={7}>Last 7 Days</option>
                                <option value={30}>Last 30 Days</option>
                            </select>
                        </div>
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.revenueTrend}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0D9488" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis
                                        dataKey="date"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
                                        tickFormatter={(value) => `₹${value / 1000}k`}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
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

                    {/* Category Distribution */}
                    <div className="bg-white rounded-3xl shadow-soft p-8 border border-slate-100/50">
                        <h3 className="text-xl font-bold text-slate-900 mb-8">Sales by Category</h3>
                        <div className="h-[300px] w-full relative">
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
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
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
                                <div key={item.name} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                        <span className="text-sm font-medium text-slate-600">{item.name}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-900">₹{Math.round(item.value / 1000)}k</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Recent Orders & Status Breakdown */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-soft border border-slate-100/50 overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-slate-900">Recent Orders</h3>
                            <Link to="/admin/orders" className="text-sm font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 group">
                                View History
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Order ID</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Amount</th>
                                        <th className="text-left py-4 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {data.recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="py-5 px-8 font-bold text-slate-900">#{order.id.slice(0, 8).toUpperCase()}</td>
                                            <td className="py-5 px-8 text-sm text-slate-500 font-medium">{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                                            <td className="py-5 px-8 font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</td>
                                            <td className="py-5 px-8">
                                                <span className={`px-3 py-1 rounded-lg text-xs font-bold capitalize ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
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
                    </div>

                    {/* Order Status Breakdown Chart */}
                    <div className="bg-white rounded-3xl shadow-soft p-8 border border-slate-100/50">
                        <h3 className="text-xl font-bold text-slate-900 mb-8">Order Logistics</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.statusBreakdown}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }}
                                        dy={10}
                                    />
                                    <YAxis axisLine={false} tickLine={false} hide />
                                    <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: '16px', border: 'none' }} />
                                    <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 p-4 bg-slate-50 rounded-2xl flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                                <Clock className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">{data.statusBreakdown.find(s => s.name === 'pending')?.count || 0} Pending</p>
                                <p className="text-xs text-slate-500 font-medium">Require immediate action</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
