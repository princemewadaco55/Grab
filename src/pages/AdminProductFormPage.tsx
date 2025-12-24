import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase';
import { Save, ArrowLeft } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function AdminProductFormPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();
    const isEdit = !!id && id !== 'new';

    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        image: '',
        inStock: true,
        discount: '0',
        rating: '4.5',
        reviews: '0',
    });

    useEffect(() => {
        if (isEdit) {
            loadProduct();
        }
    }, [id]);

    const loadProduct = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            addToast('Error loading product', 'error');
            navigate('/admin/products');
        } else if (data) {
            setForm({
                name: data.name || '',
                description: data.description || '',
                price: data.price?.toString() || '',
                category: data.category || '',
                image: data.image || '',
                inStock: data.in_stock ?? true,
                discount: data.discount?.toString() || '0',
                rating: data.rating?.toString() || '4.5',
                reviews: data.reviews?.toString() || '0',
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const productData = {
            name: form.name,
            description: form.description || null,
            price: parseFloat(form.price),
            category: form.category || null,
            image: form.image || null,
            in_stock: form.inStock,
            discount: parseInt(form.discount) || 0,
            rating: parseFloat(form.rating) || 4.5,
            reviews: parseInt(form.reviews) || 0,
        };

        if (isEdit) {
            const { error } = await supabase
                .from('products')
                .update(productData)
                .eq('id', id);

            if (error) {
                console.error('Supabase update error:', error);
                addToast(`Error updating product: ${error.message}`, 'error');
            } else {
                addToast('Product updated successfully', 'success');
                navigate('/admin/products');
            }
        } else {
            const { error } = await supabase
                .from('products')
                .insert([productData]);

            if (error) {
                console.error('Supabase insert error:', error);
                addToast(`Error creating product: ${error.message}`, 'error');
            } else {
                addToast('Product created successfully', 'success');
                navigate('/admin/products');
            }
        }

        setLoading(false);
    };

    const updateField = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    return (
        <AdminLayout>
            <div className="max-w-4xl">
                <button
                    onClick={() => navigate('/admin/products')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-bold"
                >
                    <ArrowLeft size={20} />
                    Back to Products
                </button>

                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <h1 className="text-3xl font-black text-gray-900 mb-6">
                        {isEdit ? 'Edit Product' : 'Add New Product'}
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Product Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={updateField}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={updateField}
                                rows={4}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Price (₹) *</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={form.price}
                                    onChange={updateField}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={updateField}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring- primary-100 outline-none"
                                >
                                    <option value="">Select Category</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Fashion">Fashion</option>
                                    <option value="Groceries">Groceries</option>
                                    <option value="Home & Living">Home & Living</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Image URL</label>
                            <input
                                type="url"
                                name="image"
                                value={form.image}
                                onChange={updateField}
                                placeholder="https://example.com/image.jpg"
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Discount (%)</label>
                                <input
                                    type="number"
                                    name="discount"
                                    value={form.discount}
                                    onChange={updateField}
                                    min="0"
                                    max="100"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                                <input
                                    type="number"
                                    name="rating"
                                    value={form.rating}
                                    onChange={updateField}
                                    min="0"
                                    max="5"
                                    step="0.1"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Reviews Count</label>
                                <input
                                    type="number"
                                    name="reviews"
                                    value={form.reviews}
                                    onChange={updateField}
                                    min="0"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                name="inStock"
                                checked={form.inStock}
                                onChange={updateField}
                                className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                            />
                            <label className="text-sm font-bold text-gray-700">In Stock</label>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => navigate('/admin/products')}
                                className="flex-1 px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-bold hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-6 py-3 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <Save size={20} />
                                {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
