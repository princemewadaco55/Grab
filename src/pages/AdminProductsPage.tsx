import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react';
import { supabase } from '../supabase';
import AdminLayout from '../components/AdminLayout';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface Product {
    id: string;
    name: string;
    price: number;
    category: string;
    image: string;
}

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
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Products</h2>
                        <p className="text-slate-500 text-lg mt-1">{products.length} total products</p>
                    </div>
                    <Link
                        to="/admin/products/new"
                        className="btn btn-primary"
                    >
                        <Plus className="w-4 h-4" />
                        Add Product
                    </Link>
                </div>

                {/* Search */}
                <div className="relative max-w-md">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input pl-14 py-3 text-lg"
                    />
                </div>

                {/* Products */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
                        <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">No products found</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Product</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Category</th>
                                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Price</th>
                                        <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((product) => (
                                        <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                                        <img src={product.image || 'https://via.placeholder.com/48'} alt="" className="w-full h-full object-cover" />
                                                    </div>
                                                    <span className="font-medium text-slate-800 line-clamp-1">{product.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="badge badge-teal">{product.category}</span>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-900">₹{product.price.toLocaleString('en-IN')}</td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <Link to={`/admin/products/${product.id}`} className="p-2.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                                                        <Edit className="w-5 h-5" />
                                                    </Link>
                                                    <button onClick={() => handleDelete(product.id)} className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
