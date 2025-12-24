import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';


export default function ProfilePage() {
    const { toasts, addToast, removeToast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "+91 98765 43210",
        address: "123 Luxury Lane, Bandra West, Mumbai, MH - 400050",
        gender: "Male"
    });

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);
            setProfile((p: any) => ({
                ...p,
                name: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
                email: user.email || ""
            }));
            setLoading(false);
        };
        fetchUser();
    }, [navigate]);

    const handleSave = () => {
        setIsEditing(false);
        addToast("Profile updated successfully!", "success");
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
                        {/* Sidebar */}
                        <AccountSidebar user={user} />

                        {/* Profile Content */}
                        <div className="flex-1 space-y-6">

                            {/* Personal Information */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-8">
                                <div className="flex items-center justify-between mb-10">
                                    <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                                    {!isEditing && (
                                        <button onClick={() => setIsEditing(true)} className="text-[#2874f0] font-semibold text-base hover:underline">Edit</button>
                                    )}
                                </div>

                                <div className="grid md:grid-cols-2 gap-8">
                                    <div>
                                        <label className="block text-sm text-gray-500 mb-3 font-medium">First Name</label>
                                        <input
                                            type="text"
                                            value={profile.name}
                                            disabled={!isEditing}
                                            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                            className={`w-full h-14 px-4 border-2 rounded text-base transition-colors ${isEditing ? 'bg-white border-gray-300 focus:border-[#2874f0] outline-none' : 'bg-gray-50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm text-gray-500 mb-3 font-medium">Last Name</label>
                                        <input
                                            type="text"
                                            value="Mewada"
                                            disabled={!isEditing}
                                            className={`w-full h-14 px-4 border-2 rounded text-base transition-colors ${isEditing ? 'bg-white border-gray-300 focus:border-[#2874f0] outline-none' : 'bg-gray-50 border-gray-200 text-gray-600 cursor-not-allowed'}`}
                                        />
                                    </div>
                                </div>

                                <div className="mt-10">
                                    <label className="block text-sm text-gray-500 mb-4 font-medium">Gender</label>
                                    <div className="flex gap-8">
                                        <label className={`flex items-center gap-3 cursor-pointer ${!isEditing ? 'opacity-60 cursor-not-allowed' : ''}`}>
                                            <input type="radio" name="gender" value="Male" checked={true} disabled={!isEditing} className="accent-[#2874f0] w-5 h-5" />
                                            <span className="text-base text-gray-900">Male</span>
                                        </label>
                                        <label className={`flex items-center gap-3 cursor-pointer ${!isEditing ? 'opacity-60 cursor-not-allowed' : ''}`}>
                                            <input type="radio" name="gender" value="Female" disabled={!isEditing} className="accent-[#2874f0] w-5 h-5" />
                                            <span className="text-base text-gray-900">Female</span>
                                        </label>
                                    </div>
                                </div>

                                {isEditing && (
                                    <div className="mt-10 flex gap-6">
                                        <button onClick={handleSave} className="bg-[#2874f0] text-white font-semibold h-14 px-10 rounded shadow-md hover:shadow-lg transition-shadow uppercase text-base tracking-wide">
                                            Save
                                        </button>
                                        <button onClick={() => setIsEditing(false)} className="text-[#2874f0] font-semibold text-base hover:underline uppercase tracking-wide">
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Email Address */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-semibold text-gray-900">Email Address</h3>
                                    <button className="text-[#2874f0] font-semibold text-base hover:underline">Edit</button>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-500 mb-3 font-medium">Email Address</label>
                                    <input
                                        type="text"
                                        value={profile.email}
                                        disabled
                                        className="w-full md:w-1/2 h-14 px-4 border-2 bg-gray-50 border-gray-200 rounded text-base text-gray-600 cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* Mobile Number */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xl font-semibold text-gray-900">Mobile Number</h3>
                                    <button className="text-[#2874f0] font-semibold text-base hover:underline">Edit</button>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-500 mb-3 font-medium">Mobile Number</label>
                                    <input
                                        type="text"
                                        value={profile.phone}
                                        disabled
                                        className="w-full md:w-1/2 h-14 px-4 border-2 bg-gray-50 border-gray-200 rounded text-base text-gray-600 cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* FAQs */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-8 mb-8">
                                <h3 className="text-xl font-semibold text-gray-900 mb-8">FAQs</h3>
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="font-semibold text-base text-gray-900 mb-3">What happens when I update my email address (or mobile number)?</h4>
                                        <p className="text-base text-gray-600 leading-relaxed">Your login email id (or mobile number) changes, likewise. You'll receive all your account related communication on your updated email address (or mobile number).</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-base text-gray-900 mb-3">When will my account be updated with the new email address (or mobile number)?</h4>
                                        <p className="text-base text-gray-600 leading-relaxed">It happens as soon as you confirm the verification code sent to your email (or mobile) and save the changes.</p>
                                    </div>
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
