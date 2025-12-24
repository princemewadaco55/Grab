import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Ticket, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface Coupon {
    id: string;
    code: string;
    description: string;
    discount_amount: number;
    min_order_value: number;
    valid_until: string;
    is_active: boolean;
}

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
            <div className="space-y-8 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Manage Coupons</h1>
                        <p className="text-base text-gray-500">Create and manage discount codes for your users.</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-[#2874f0] text-white px-6 py-3 h-14 rounded font-semibold text-base flex items-center gap-3 shadow-md hover:shadow-lg transition-shadow"
                    >
                        <Plus size={20} />
                        Create Coupon
                    </button>
                </div>

                {/* Create Form */}
                {showForm && (
                    <div className="bg-white p-8 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 uppercase mb-6">New Coupon Details</h3>
                        <form onSubmit={handleCreate}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Coupon Code</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none uppercase font-bold text-gray-800"
                                        placeholder="Ex: WELCOME50"
                                        value={formData.code}
                                        onChange={e => setFormData({ ...formData, code: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Valid Until</label>
                                    <input
                                        required
                                        type="date"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        value={formData.valid_until}
                                        onChange={e => setFormData({ ...formData, valid_until: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Discount Amount (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        placeholder="50"
                                        value={formData.discount_amount}
                                        onChange={e => setFormData({ ...formData, discount_amount: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Min Order Value (₹)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        placeholder="500"
                                        value={formData.min_order_value}
                                        onChange={e => setFormData({ ...formData, min_order_value: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="mb-8">
                                <label className="block text-sm text-gray-500 font-medium mb-3">Description</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                    placeholder="Get flat ₹50 off on orders above ₹500"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4">
                                <button type="submit" className="bg-[#2874f0] text-white px-8 py-3 h-14 rounded text-base font-semibold shadow-md uppercase">Save Coupon</button>
                                <button type="button" onClick={() => setShowForm(false)} className="bg-white border-2 border-gray-200 text-gray-700 px-8 py-3 h-14 rounded text-base font-semibold uppercase hover:bg-gray-50">Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Coupons List */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center p-16">
                            <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : coupons.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-16 text-center">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                                <Ticket size={36} className="text-[#2874f0]" />
                            </div>
                            <p className="text-xl font-semibold text-gray-900">No coupons active</p>
                            <p className="text-base text-gray-500 mt-2 max-w-sm">Create your first coupon code to start offering discounts to your users.</p>
                            <button
                                onClick={() => setShowForm(true)}
                                className="mt-6 text-[#2874f0] font-semibold text-base uppercase hover:underline"
                            >
                                Create Now →
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Coupon Code</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Discount</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Min Order</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Expires On</th>
                                        <th className="py-4 px-6 text-sm font-semibold text-gray-600 uppercase text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {coupons.map((coupon) => (
                                        <tr key={coupon.id} className="hover:bg-gray-50">
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    <Ticket size={20} className="text-[#2874f0]" />
                                                    <div>
                                                        <div className="font-bold text-gray-900 text-base">{coupon.code}</div>
                                                        <div className="text-sm text-gray-500 truncate max-w-[250px]">{coupon.description}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6 text-base font-semibold text-green-600">
                                                ₹{coupon.discount_amount}
                                            </td>
                                            <td className="py-5 px-6 text-base text-gray-600">
                                                ₹{coupon.min_order_value}
                                            </td>
                                            <td className="py-5 px-6 text-base text-gray-600 font-medium">
                                                {new Date(coupon.valid_until).toLocaleDateString()}
                                            </td>
                                            <td className="py-5 px-6 text-right">
                                                <button
                                                    onClick={() => handleDelete(coupon.id)}
                                                    className="p-3 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
