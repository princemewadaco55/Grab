import AdminLayout from '../components/AdminLayout';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface Product {
    id: string;
    name: string;
    price: number;
    category: string | null;
    image: string | null;
    inStock: boolean;
    rating: number | null;
    discount: number | null;
}

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('name');

        if (error) {
            addToast('Error loading products', 'error');
            console.error(error);
        } else {
            setProducts(data || []);
        }
        setLoading(false);
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

        if (error) {
            addToast('Error deleting product', 'error');
        } else {
            addToast('Product deleted successfully', 'success');
            loadProducts();
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="space-y-8 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Products</h1>
                        <p className="text-base text-gray-500">Manage your product inventory</p>
                    </div>
                    <Link
                        to="/admin/products/new"
                        className="bg-[#2874f0] text-white px-6 py-3 h-14 rounded font-semibold text-base flex items-center gap-3 shadow-md hover:shadow-lg transition-shadow"
                    >
                        <Plus size={20} />
                        Add Product
                    </Link>
                </div>

                {/* Search */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] p-6 border border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 h-14 rounded border-2 border-gray-200 focus:border-[#2874f0] outline-none text-base"
                        />
                    </div>
                </div>

                {/* Products Table */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <Package size={48} className="mb-4" />
                            <p className="text-lg font-semibold">No products found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Product</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Category</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Price</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Stock</th>
                                        <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id} className="border-t border-gray-100 hover:bg-gray-50">
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    <img
                                                        src={product.image || 'https://via.placeholder.com/60'}
                                                        alt={product.name}
                                                        className="w-12 h-12 rounded object-cover bg-gray-100"
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-base text-gray-900">{product.name}</p>
                                                        <p className="text-sm text-gray-500">ID: {product.id.slice(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <span className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-sm font-semibold">
                                                    {product.category || 'Uncategorized'}
                                                </span>
                                            </td>
                                            <td className="py-5 px-6 font-semibold text-base text-gray-900">
                                                ₹{product.price.toLocaleString()}
                                            </td>
                                            <td className="py-5 px-6">
                                                <span className={`px-4 py-2 rounded text-sm font-semibold ${product.inStock
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        to={`/admin/products/${product.id}/edit`}
                                                        className="p-3 rounded-full hover:bg-blue-50 text-[#2874f0] transition-colors"
                                                    >
                                                        <Edit size={20} />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(product.id, product.name)}
                                                        className="p-3 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>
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
