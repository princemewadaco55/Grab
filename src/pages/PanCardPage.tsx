import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import { FileText, Upload } from 'lucide-react';

export default function PanCardPage() {
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [panNumber, setPanNumber] = useState('');
    const [fullName, setFullName] = useState('');
    const [declaration, setDeclaration] = useState(false);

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
        if (!declaration) {
            addToast('Please agree to the declaration', 'error');
            return;
        }
        if (panNumber.length !== 10) {
            addToast('Invalid PAN Number', 'error');
            return;
        }
        addToast('PAN Card Details Uploaded Successfully', 'success');
        setPanNumber('');
        setFullName('');
        setDeclaration(false);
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

                        <div className="flex-1 bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded min-h-[500px] p-8">
                            <h1 className="text-xl font-semibold text-gray-900 mb-8 flex items-center gap-3">
                                <FileText className="text-[#2874f0]" size={24} />
                                PAN Card Information
                            </h1>

                            <div className="bg-blue-50 border border-blue-100 rounded p-6 mb-10">
                                <p className="text-base text-gray-700 leading-relaxed">
                                    A PAN card will be required for transactions above ₹50,000 as per RBI regulations.
                                    Your PAN details will be securely stored and used only for verification purposes.
                                </p>
                            </div>

                            <form onSubmit={handleSave} className="max-w-lg">
                                <div className="mb-8">
                                    <label className="block text-sm text-gray-500 font-medium mb-3">PAN Card Number</label>
                                    <input
                                        type="text"
                                        placeholder="ABCDE1234F"
                                        value={panNumber}
                                        onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none uppercase font-semibold tracking-wider"
                                        required
                                        maxLength={10}
                                    />
                                </div>
                                <div className="mb-8">
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Full Name (as on PAN Card)</label>
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full h-14 px-4 border-2 border-gray-200 rounded text-base focus:border-[#2874f0] outline-none"
                                        required
                                    />
                                </div>

                                <div className="mb-10">
                                    <label className="block text-sm text-gray-500 font-medium mb-3">Upload PAN Card Image</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded p-8 text-center hover:border-[#2874f0] transition-colors cursor-pointer">
                                        <Upload size={32} className="mx-auto text-gray-400 mb-3" />
                                        <p className="text-base text-gray-600 mb-2">Click to upload or drag and drop</p>
                                        <p className="text-sm text-gray-400">PNG, JPG up to 5MB</p>
                                        <input type="file" className="hidden" accept="image/*" />
                                    </div>
                                </div>

                                <div className="mb-10 flex items-start gap-4">
                                    <input
                                        type="checkbox"
                                        id="declaration"
                                        checked={declaration}
                                        onChange={(e) => setDeclaration(e.target.checked)}
                                        className="mt-1 accent-[#2874f0] w-5 h-5"
                                    />
                                    <label htmlFor="declaration" className="text-sm text-gray-500 leading-6">
                                        I do hereby declare that the PAN details provided by me are accurate and correct to the best of my knowledge and belief. I also understand that any discrepancy in the details provided by me may lead to the cancellation of the services.
                                    </label>
                                </div>

                                <button type="submit" className="bg-[#2874f0] text-white px-12 py-4 h-14 text-base font-semibold uppercase shadow-md rounded hover:shadow-lg transition-shadow">
                                    Upload PAN Details
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
