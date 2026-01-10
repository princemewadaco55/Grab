import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Ticket, Plus, Trash2, Calendar, Tag, AlertCircle, Sparkles } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import type { Coupon } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function AdminCouponsPage() {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const { toasts, addToast, removeToast } = useToast();

    const [formData, setFormData] = useState({
        code: '',
        description: '',
        discount_amount: '',
        min_order_value: '',
        valid_until: ''
    });

    useEffect(() => {
        loadCoupons();
    }, []);

    const loadCoupons = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('coupons')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.log('Error loading coupons:', error);
        } else {
            setCoupons(data || []);
        }
        setLoading(false);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        const newCoupon = {
            code: formData.code.toUpperCase(),
            description: formData.description,
            discount_amount: parseFloat(formData.discount_amount),
            min_order_value: parseFloat(formData.min_order_value) || 0,
            valid_until: formData.valid_until,
            is_active: true
        };

        const { data, error } = await supabase
            .from('coupons')
            .insert([newCoupon])
            .select();

        if (error) {
            console.error('Supabase insert error:', error);
            addToast(`Failed to create coupon: ${error.message}`, 'error');
        } else if (data && data.length > 0) {
            addToast('Coupon created successfully!', 'success');
            setCoupons([data[0], ...coupons]);
            setShowForm(false);
            setFormData({ code: '', description: '', discount_amount: '', min_order_value: '', valid_until: '' });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this coupon?')) return;

        const { error } = await supabase
            .from('coupons')
            .delete()
            .eq('id', id);

        if (error) {
            addToast('Error deleting coupon', 'error');
        } else {
            addToast('Coupon deleted', 'success');
        }
        setCoupons(coupons.filter(c => c.id !== id));
    };

    return (
        <AdminLayout>
            <motion.div
                className="space-y-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Active Coupons</h1>
                        <p className="text-slate-500 text-lg font-medium mt-1">Manage discounts and promotional codes</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowForm(!showForm)}
                        className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition-all ${showForm
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white hover:shadow-primary-500/30'
                            }`}
                    >
                        {showForm ? 'Cancel Creation' : (
                            <>
                                <Plus className="w-5 h-5" />
                                <span>Create Coupon</span>
                            </>
                        )}
                    </motion.button>
                </div>

                {/* Create Form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, y: -20 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -20 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="overflow-hidden"
                        >
                            <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 shadow-sm border border-white/40 mb-8 relative group">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-indigo-500/5 pointer-events-none" />
                                <div className="relative z-10 flex flex-col lg:flex-row gap-8">
                                    <div className="lg:w-1/3 space-y-4">
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-2">
                                            <Sparkles className="w-8 h-8 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900">New Promotion</h3>
                                            <p className="text-slate-500 mt-1">Create a new discount code for your customers. Set limits and expiry dates to manage usage.</p>
                                        </div>
                                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                                            <div className="flex gap-3">
                                                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                                                <p className="text-sm text-amber-700 font-medium">Coupons are applied to the subtotal before tax and shipping.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <form onSubmit={handleCreate} className="lg:flex-1 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Coupon Code</label>
                                                <div className="relative">
                                                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                    <input
                                                        required
                                                        type="text"
                                                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-800 placeholder:text-slate-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none uppercase tracking-wide transition-all"
                                                        placeholder="SUMMER25"
                                                        value={formData.code}
                                                        onChange={e => setFormData({ ...formData, code: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Valid Until</label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                                    <input
                                                        required
                                                        type="date"
                                                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                        value={formData.valid_until}
                                                        onChange={e => setFormData({ ...formData, valid_until: e.target.value })}
                                                        min={new Date().toISOString().split('T')[0]}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Discount Amount (₹)</label>
                                                <div className="relative">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                                    <input
                                                        required
                                                        type="number"
                                                        className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                        placeholder="100"
                                                        value={formData.discount_amount}
                                                        onChange={e => setFormData({ ...formData, discount_amount: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Min Order Value (₹)</label>
                                                <div className="relative">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                                    <input
                                                        required
                                                        type="number"
                                                        className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                        placeholder="500"
                                                        value={formData.min_order_value}
                                                        onChange={e => setFormData({ ...formData, min_order_value: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
                                            <input
                                                required
                                                type="text"
                                                className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 placeholder:text-slate-300 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                placeholder="e.g. Flat ₹100 off on all electronics order above ₹500"
                                                value={formData.description}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="pt-2">
                                            <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                                                Create Coupon
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Coupons Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : coupons.length === 0 ? (
                    <motion.div variants={item} className="text-center py-20">
                        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Ticket className="w-12 h-12 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">No active coupons</h3>
                        <p className="text-slate-500 mt-2">Create your first discount code to get started.</p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="mt-6 text-primary-600 font-bold hover:underline"
                        >
                            Create Now →
                        </button>
                    </motion.div>
                ) : (
                    <motion.div variants={container} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {coupons.map((coupon) => (
                            <motion.div
                                key={coupon.id}
                                variants={item}
                                layout
                                className="group relative bg-white/80 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm hover:shadow-md transition-all overflow-hidden"
                            >
                                {/* Decorative "ticket" circles */}
                                <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#F8FAFC] rounded-full border border-white/50 shadow-inner" />
                                <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#F8FAFC] rounded-full border border-white/50 shadow-inner" />

                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-primary-500/20">
                                            <span className="text-lg">%</span>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-slate-900 tracking-tight">{coupon.code}</h3>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-green-100 text-green-700 tracking-wide">
                                                Active
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-2xl font-black text-slate-900">₹{coupon.discount_amount}</span>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">OFF</span>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                        {coupon.description}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
                                            <span className="text-xs font-bold text-slate-400 uppercase">Min Order</span>
                                            <span className="text-xs font-bold text-slate-700">₹{coupon.min_order_value}</span>
                                        </div>
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
                                            <Calendar className="w-3 h-3 text-slate-400" />
                                            <span className="text-xs font-bold text-slate-700">
                                                Valid till {new Date(coupon.valid_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                    <div className="text-xs font-semibold text-slate-400 pl-4 border-l-2 border-slate-200">
                                        ID: {coupon.id.slice(0, 8)}...
                                    </div>
                                    <button
                                        onClick={() => handleDelete(coupon.id)}
                                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                        title="Delete Coupon"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </motion.div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
