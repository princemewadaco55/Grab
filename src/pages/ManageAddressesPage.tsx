import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, MapPin, Home, Briefcase, Trash2, Edit2, Loader2, ArrowLeft } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import { useCart } from '../hooks/useCart';

interface Address {
    id: string;
    name: string;
    mobile: string;
    pincode: string;
    locality: string;
    address: string;
    city: string;
    state: string;
    type: 'HOME' | 'WORK';
}

export default function ManageAddressesPage() {
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);

    const [addresses, setAddresses] = useState<Address[]>([
        {
            id: '1',
            name: 'Prince Mewada',
            mobile: '9876543210',
            pincode: '380001',
            locality: 'Navrangpura',
            address: '123, Galaxy Apartments, Near Law Garden',
            city: 'Ahmedabad',
            state: 'Gujarat',
            type: 'HOME'
        }
    ]);

    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        pincode: '',
        locality: '',
        address: '',
        city: '',
        state: '',
        type: 'HOME' as 'HOME' | 'WORK'
    });

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate('/login');
            return;
        }
        // In a real app, verify address table exists, if not use local state mock
        setLoading(false);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingId) {
            setAddresses(addresses.map(addr =>
                addr.id === editingId
                    ? { ...formData, id: editingId }
                    : addr
            ));
            addToast('Address updated successfully', 'success');
        } else {
            const newAddress: Address = {
                id: Math.random().toString(36).substr(2, 9),
                ...formData
            };
            setAddresses([...addresses, newAddress]);
            addToast('Address added successfully', 'success');
        }

        setShowAddForm(false);
        setEditingId(null);
        resetFormData();
    };

    const handleEdit = (addr: Address) => {
        setFormData({
            name: addr.name,
            mobile: addr.mobile,
            pincode: addr.pincode,
            locality: addr.locality,
            address: addr.address,
            city: addr.city,
            state: addr.state,
            type: addr.type
        });
        setEditingId(addr.id);
        setShowAddForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetFormData = () => {
        setFormData({
            name: '', mobile: '', pincode: '', locality: '', address: '', city: '', state: '', type: 'HOME'
        });
    };

    const handleDelete = (id: string) => {
        setAddresses(addresses.filter(a => a.id !== id));
        addToast('Address deleted', 'success');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-24 md:h-32" />

            <main className="flex-1 py-8 md:py-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">

                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Addresses</h1>
                            <p className="text-gray-500 mt-1">Manage your delivery locations</p>
                        </div>
                        {!showAddForm && (
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all hover:scale-105 active:scale-95"
                            >
                                <Plus size={20} />
                                Add New Address
                            </button>
                        )}
                    </div>

                    {showAddForm ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-primary-600" />
                                    {editingId ? 'Edit Address' : 'Add New Address'}
                                </h3>
                                <button onClick={() => { setShowAddForm(false); setEditingId(null); resetFormData(); }} className="text-gray-400 hover:text-gray-600">
                                    <ArrowLeft className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="p-6 md:p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">Mobile Number</label>
                                        <input
                                            required
                                            type="tel"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                                            value={formData.mobile}
                                            onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">Pincode</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                                            value={formData.pincode}
                                            onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">Locality</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                                            value={formData.locality}
                                            onChange={e => setFormData({ ...formData, locality: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Address (Area and Street)</label>
                                    <textarea
                                        required
                                        rows={3}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all resize-none"
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">City</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all"
                                            value={formData.city}
                                            onChange={e => setFormData({ ...formData, city: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700">State</label>
                                        <select
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all bg-white"
                                            value={formData.state}
                                            onChange={e => setFormData({ ...formData, state: e.target.value })}
                                        >
                                            <option value="">Select State</option>
                                            <option value="Gujarat">Gujarat</option>
                                            <option value="Maharashtra">Maharashtra</option>
                                            <option value="Rajasthan">Rajasthan</option>
                                            <option value="Karnataka">Karnataka</option>
                                            <option value="Delhi">Delhi</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-sm font-semibold text-gray-700">Address Type</label>
                                    <div className="flex gap-4">
                                        <label className={`flex-1 sm:flex-none py-2.5 px-6 rounded-xl border cursor-pointer transition-all flex items-center justify-center gap-2 ${formData.type === 'HOME' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                                            <input type="radio" name="type" className="hidden" checked={formData.type === 'HOME'} onChange={() => setFormData({ ...formData, type: 'HOME' })} />
                                            <Home className="w-4 h-4" />
                                            <span className="font-medium">Home</span>
                                        </label>
                                        <label className={`flex-1 sm:flex-none py-2.5 px-6 rounded-xl border cursor-pointer transition-all flex items-center justify-center gap-2 ${formData.type === 'WORK' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                                            <input type="radio" name="type" className="hidden" checked={formData.type === 'WORK'} onChange={() => setFormData({ ...formData, type: 'WORK' })} />
                                            <Briefcase className="w-4 h-4" />
                                            <span className="font-medium">Work</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => { setShowAddForm(false); setEditingId(null); resetFormData(); }}
                                        className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="px-8 py-2.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all hover:scale-105 active:scale-95">
                                        {editingId ? 'Update Address' : 'Save Address'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="w-full sm:hidden mb-6 flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md"
                        >
                            <Plus size={20} />
                            Add New Address
                        </button>
                    )}

                    {/* Address List */}
                    <div className="grid gap-4">
                        {addresses.length > 0 ? addresses.map((addr) => (
                            <div key={addr.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative">
                                <div className="flex justify-between items-start">
                                    <div className="flex gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${addr.type === 'HOME' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                            {addr.type === 'HOME' ? <Home className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="font-bold text-gray-900">{addr.name}</h3>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${addr.type === 'HOME' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                                    {addr.type}
                                                </span>
                                            </div>
                                            <p className="text-gray-900 font-medium text-sm mb-2">{addr.mobile}</p>
                                            <p className="text-gray-500 text-sm leading-relaxed max-w-lg">
                                                {addr.address}, {addr.locality}, <br />
                                                {addr.city}, {addr.state} - <span className="font-semibold text-gray-700">{addr.pincode}</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 sm:static sm:opacity-100">
                                        <button onClick={() => handleEdit(addr)} className="p-2 rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors" title="Edit">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(addr.id)} className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors" title="Delete">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 border-dashed">
                                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500">No addresses saved yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
