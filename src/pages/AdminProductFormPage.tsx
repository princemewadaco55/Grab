import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase';
import { Save, ArrowLeft, Upload, X, Loader2, ImagePlus } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { motion } from 'framer-motion';

export default function AdminProductFormPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toasts, addToast, removeToast } = useToast();
    const isEdit = !!id && id !== 'new';

    const [uploading, setUploading] = useState(false);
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

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            if (!event.target.files || event.target.files.length === 0) {
                return;
            }
            setUploading(true);

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage.from('products').getPublicUrl(filePath);

            setForm(prev => ({ ...prev, image: data.publicUrl }));
            addToast('Image uploaded successfully', 'success');
        } catch (error: any) {
            addToast(`Upload failed: ${error.message}`, 'error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <AdminLayout>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="max-w-5xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={() => navigate('/admin/products')}
                        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-colors group"
                    >
                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center group-hover:border-primary-500 group-hover:text-primary-600 transition-all">
                            <ArrowLeft size={16} />
                        </div>
                        Back to Products
                    </button>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                        {isEdit ? 'Edit Product' : 'New Product'}
                    </h1>
                </div>

                <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-sm relative overflow-hidden"
                        >
                            <div className="relative z-10 space-y-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-6">Basic Information</h3>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Product Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={updateField}
                                        required
                                        placeholder="e.g. Wireless Noise-Cancelling Headphones"
                                        className="w-full px-5 py-4 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-300 placeholder:font-normal"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={updateField}
                                        rows={6}
                                        placeholder="Detailed description of the product..."
                                        className="w-full px-5 py-4 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all text-slate-700 placeholder:text-slate-300 resize-none"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/40 shadow-sm relative overflow-hidden"
                        >
                            <div className="relative z-10 space-y-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-6">Pricing & Inventory</h3>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Base Price (₹)</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                            <input
                                                type="number"
                                                name="price"
                                                value={form.price}
                                                onChange={updateField}
                                                required
                                                min="0"
                                                step="0.01"
                                                className="w-full pl-8 pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none font-bold text-slate-900"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Discount (%)</label>
                                        <input
                                            type="number"
                                            name="discount"
                                            value={form.discount}
                                            onChange={updateField}
                                            min="0"
                                            max="100"
                                            className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none font-bold text-slate-900"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="flex items-center h-5">
                                        <input
                                            id="inStock"
                                            type="checkbox"
                                            name="inStock"
                                            checked={form.inStock}
                                            onChange={updateField}
                                            className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                        />
                                    </div>
                                    <label htmlFor="inStock" className="flex flex-col cursor-pointer">
                                        <span className="text-sm font-bold text-slate-900">In Stock</span>
                                        <span className="text-xs text-slate-500">Available for purchase immediately</span>
                                    </label>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/40 shadow-sm"
                        >
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Product Image</h3>
                            <div className="space-y-4">
                                <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden relative group border-2 border-dashed border-slate-200 hover:border-primary-500 transition-colors">
                                    {form.image ? (
                                        <>
                                            <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => setForm({ ...form, image: '' })}
                                                    className="p-2 bg-white rounded-full text-rose-500 hover:scale-110 transition-transform shadow-lg"
                                                >
                                                    <X size={20} />
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                                            {uploading ? (
                                                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                                            ) : (
                                                <>
                                                    <ImagePlus className="w-8 h-8 text-slate-400 mb-2 group-hover:text-primary-500 transition-colors" />
                                                    <p className="text-sm font-bold text-slate-500 group-hover:text-primary-600">Upload Image</p>
                                                </>
                                            )}
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                disabled={uploading}
                                            />
                                        </label>
                                    )}
                                </div>
                                <div className="relative">
                                    <input
                                        type="url"
                                        name="image"
                                        value={form.image}
                                        onChange={updateField}
                                        placeholder="Or paste image URL"
                                        className="w-full pl-3 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-primary-500 outline-none"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/40 shadow-sm"
                        >
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Metadata</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                                    <select
                                        name="category"
                                        value={form.category}
                                        onChange={updateField}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-primary-500 outline-none font-medium text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors"
                                    >
                                        <option value="">Select Category</option>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Fashion">Fashion</option>
                                        <option value="Groceries">Groceries</option>
                                        <option value="Home & Living">Home & Living</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Rating</label>
                                        <input
                                            type="number"
                                            name="rating"
                                            value={form.rating}
                                            onChange={updateField}
                                            min="0"
                                            max="5"
                                            step="0.1"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Reviews</label>
                                        <input
                                            type="number"
                                            name="reviews"
                                            value={form.reviews}
                                            onChange={updateField}
                                            min="0"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-black text-lg shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <Save className="w-6 h-6" />
                                    {isEdit ? 'Save Changes' : 'Create Product'}
                                </>
                            )}
                        </motion.button>
                    </div>
                </form>
            </motion.div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
