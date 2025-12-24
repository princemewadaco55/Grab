import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Plus } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';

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
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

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
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);
            setLoading(false);
        };
        fetchUser();
    }, [navigate]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        const newAddress: Address = {
            id: Math.random().toString(36).substr(2, 9),
            ...formData
        };
        setAddresses([...addresses, newAddress]);
        setShowAddForm(false);
        setFormData({
            name: '', mobile: '', pincode: '', locality: '', address: '', city: '', state: '', type: 'HOME'
        });
        addToast('Address saved successfully', 'success');
    };

    const handleDelete = (id: string) => {
        setAddresses(addresses.filter(a => a.id !== id));
        addToast('Address deleted', 'success');
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#f1f3f6]">
                <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#2874f0] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />
            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-10">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <AccountSidebar user={user} />

                        <div className="flex-1">
                            <div className="bg-white px-8 py-8 mb-6 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)]">
                                <h1 className="text-xl font-semibold text-gray-900 mb-8">Manage Addresses</h1>

                                {!showAddForm ? (
                                    <button
                                        onClick={() => setShowAddForm(true)}
                                        className="flex items-center gap-3 text-[#2874f0] font-semibold text-base uppercase border-2 border-dashed border-gray-300 w-full p-5 mb-8 hover:bg-blue-50 hover:border-[#2874f0] transition-colors rounded"
                                    >
                                        <Plus size={20} />
                                        Add A New Address
                                    </button>
                                ) : (
                                    <div className="bg-[#f5faff] p-8 mb-8 border border-gray-200 rounded">
                                        <h3 className="text-[#2874f0] text-base font-semibold uppercase mb-6">Add A New Address</h3>
                                        <form onSubmit={handleSave}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">Name</label>
                                                    <input required type="text" placeholder="Full Name" className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">Mobile</label>
                                                    <input required type="text" placeholder="10-digit mobile number" className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none" value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">Pincode</label>
                                                    <input required type="text" placeholder="Pincode" className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none" value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">Locality</label>
                                                    <input required type="text" placeholder="Locality" className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none" value={formData.locality} onChange={e => setFormData({ ...formData, locality: e.target.value })} />
                                                </div>
                                            </div>
                                            <div className="mb-6">
                                                <label className="block text-sm text-gray-500 font-medium mb-3">Address</label>
                                                <textarea required rows={3} placeholder="Address (Area and Street)" className="w-full p-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none resize-none" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}></textarea>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">City</label>
                                                    <input required type="text" placeholder="City/District/Town" className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                                                </div>
                                                <div>
                                                    <label className="block text-sm text-gray-500 font-medium mb-3">State</label>
                                                    <select className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none appearance-none bg-white" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })}>
                                                        <option value="">--Select State--</option>
                                                        <option value="Gujarat">Gujarat</option>
                                                        <option value="Maharashtra">Maharashtra</option>
                                                        <option value="Rajasthan">Rajasthan</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="mb-8">
                                                <label className="block text-sm text-gray-500 font-medium mb-4">Address Type</label>
                                                <div className="flex gap-6">
                                                    <label className="flex items-center gap-3 cursor-pointer">
                                                        <input type="radio" name="type" className="accent-[#2874f0] w-5 h-5" checked={formData.type === 'HOME'} onChange={() => setFormData({ ...formData, type: 'HOME' })} />
                                                        <span className="text-base">Home</span>
                                                    </label>
                                                    <label className="flex items-center gap-3 cursor-pointer">
                                                        <input type="radio" name="type" className="accent-[#2874f0] w-5 h-5" checked={formData.type === 'WORK'} onChange={() => setFormData({ ...formData, type: 'WORK' })} />
                                                        <span className="text-base">Work</span>
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="flex gap-4">
                                                <button type="submit" className="bg-[#2874f0] text-white px-10 py-4 h-14 text-base font-semibold uppercase shadow-md rounded">Save</button>
                                                <button type="button" onClick={() => setShowAddForm(false)} className="text-[#2874f0] font-semibold text-base uppercase px-6">Cancel</button>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                {/* Address List */}
                                <div className="space-y-5">
                                    {addresses.length > 0 ? addresses.map((addr) => (
                                        <div key={addr.id} className="border-2 border-gray-200 p-6 rounded relative group hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <div className="flex items-center gap-4 mb-4">
                                                        <span className="bg-gray-100 px-3 py-1 rounded text-xs text-gray-600 font-semibold uppercase">{addr.type}</span>
                                                        <div className="flex items-center gap-6">
                                                            <span className="font-semibold text-base text-gray-900">{addr.name}</span>
                                                            <span className="font-semibold text-base text-gray-900">{addr.mobile}</span>
                                                        </div>
                                                    </div>
                                                    <div className="text-base text-gray-700 leading-7">
                                                        {addr.address}, {addr.locality}, <br />
                                                        {addr.city}, {addr.state} - <span className="font-bold">{addr.pincode}</span>
                                                    </div>
                                                </div>
                                                <div className="relative">
                                                    <button className="text-gray-400 hover:text-gray-600 p-2">
                                                        <MoreVertical size={22} />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="hidden group-hover:flex gap-4 absolute bottom-4 right-6 bg-white">
                                                <button className="text-[#2874f0] text-base font-semibold uppercase hover:underline">Edit</button>
                                                <button onClick={() => handleDelete(addr.id)} className="text-red-500 text-base font-semibold uppercase hover:underline">Delete</button>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-12 text-gray-500 text-base">No addresses found. Add one now!</div>
                                    )}
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
