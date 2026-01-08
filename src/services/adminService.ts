import { supabase } from '../supabase';

export interface AnalyticsData {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    revenueTrend: { date: string; amount: number }[];
    categorySales: { name: string; value: number }[];
    statusBreakdown: { name: string; count: number }[];
    recentOrders: any[];
}

export const fetchAdminAnalytics = async (days: number = 7): Promise<AnalyticsData> => {
    const [ordersRes, productsRes, orderItemsRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('products').select('id, category'),
        supabase.from('order_items').select('*, products(category)')
    ]);

    const allOrders = ordersRes.data || [];
    const products = productsRes.data || [];
    const orderItems = orderItemsRes.data || [];

    // Filter orders by date range
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const orders = allOrders.filter(o => new Date(o.created_at) >= cutoffDate);

    // 1. Basic Stats
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const totalCustomers = new Set(orders.map(o => o.user_id)).size;

    // 2. Revenue Trend (Dynamic Days)
    const dateList = [...Array(days)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (days - 1 - i));
        return d.toISOString().split('T')[0];
    });

    const revenueTrend = dateList.map(date => ({
        date: new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        amount: orders
            .filter(o => o.created_at.startsWith(date))
            .reduce((sum, o) => sum + (o.total_amount || 0), 0)
    }));

    // 3. Category Sales
    const categoryCounts: Record<string, number> = {};
    orderItems.forEach((item: any) => {
        const cat = item.products?.category || 'Uncategorized';
        // Only count if order is within range (optional? but usually requested)
        categoryCounts[cat] = (categoryCounts[cat] || 0) + (item.price * item.quantity);
    });
    const categorySales = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));

    // 4. Status Breakdown
    const statusCounts: Record<string, number> = {};
    orders.forEach(o => {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });
    const statusBreakdown = Object.entries(statusCounts).map(([name, count]) => ({ name, count }));

    return {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        revenueTrend,
        categorySales,
        statusBreakdown,
        recentOrders: orders.slice(0, 5)
    };
};

export const fetchUsers = async () => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*');

    if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
    }
    return data || [];
};

export const updateUserStatus = async (userId: string, updates: any) => {
    const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

    if (error) throw error;
    return true;
};
