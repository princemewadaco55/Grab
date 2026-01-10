import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Package, Filter, MoreVertical } from 'lucide-react';
import { supabase } from '../supabase';
import AdminLayout from '../components/AdminLayout';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
    id: string;
    name: string;
    price: number;
    category: string;
    image: string;
}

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

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (data) setProducts(data);
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this product?')) return;
        await supabase.from('products').delete().eq('id', id);
        setProducts(products.filter(p => p.id !== id));
        addToast('Product deleted', 'success');
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AdminLayout>
            <motion.div
                className="space-y-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <motion.div variants={item}>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Products</h2>
                        <p className="text-slate-500 text-lg font-medium mt-1">Manage your inventory</p>
                    </motion.div>
                    <motion.div variants={item}>
                        <Link
                            to="/admin/products/new"
                            className="btn btn-primary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 hover:translate-y-[-2px] transition-all"
                        >
                            <Plus className="w-5 h-5" />
                            <span className="font-bold">Add Product</span>
                        </Link>
                    </motion.div>
                </div>

                <motion.div variants={item} className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-white/40 overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />

                    {/* Toolbar */}
                    <div className="p-6 border-b border-slate-100/50 flex flex-col sm:flex-row gap-4 justify-between items-center relative z-10">
                        <div className="relative w-full sm:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none font-medium placeholder:text-slate-400"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors">
                            <Filter className="w-4 h-4" />
                            Filters
                        </button>
                    </div>

                    {/* Products Table */}
                    <div className="overflow-x-auto relative z-10">
                        {loading ? (
                            <div className="flex justify-center py-20">
                                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Package className="w-10 h-10 text-slate-400" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">No products found</h3>
                                <p className="text-slate-500">Try adjusting your search or filters</p>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="text-left px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Product</th>
                                        <th className="text-left px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Category</th>
                                        <th className="text-left px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Price</th>
                                        <th className="text-right px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100/50">
                                    <AnimatePresence>
                                        {filtered.map((product) => (
                                            <motion.tr
                                                key={product.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="hover:bg-white/60 transition-colors group"
                                            >
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200 shadow-sm group-hover:scale-105 transition-transform duration-300">
                                                            <img src={product.image || 'https://via.placeholder.com/48'} alt="" className="w-full h-full object-cover" />
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-slate-900 line-clamp-1 text-lg">{product.name}</div>
                                                            <div className="text-xs font-mono text-slate-400 mt-1">ID: {product.id.slice(0, 8)}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                                        {product.category}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <div className="font-black text-slate-900">₹{product.price.toLocaleString('en-IN')}</div>
                                                </td>
                                                <td className="px-8 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Link to={`/admin/products/${product.id}`} className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                                                            <Edit className="w-5 h-5" />
                                                        </Link>
                                                        <button onClick={() => handleDelete(product.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        )}
                    </div>
                </motion.div>
            </motion.div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
