import AdminLayout from '../components/AdminLayout';
import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Gift, Plus, Copy, CreditCard, Sparkles, CheckCircle, Hash } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function AdminGiftCardsPage() {
    const [giftCards, setGiftCards] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const { toasts, addToast, removeToast } = useToast();

    // Generation Form
    const [amount, setAmount] = useState('1000');
    const [quantity, setQuantity] = useState('1');

    useEffect(() => {
        loadGiftCards();
    }, []);

    const loadGiftCards = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('gift_cards')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.log('Error loading logs:', error);
        } else {
            setGiftCards(data || []);
        }
        setLoading(false);
    };

    const generateCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        // Format: GC-XXXX-XXXX-XXXX
        const segment = () => Array(4).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
        return `GC-${segment()}-${segment()}-${segment()}`;
    };

    const generatePin = () => {
        // 6 digit pin
        return Math.floor(100000 + Math.random() * 900000).toString();
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setGenerating(true);

        const qty = parseInt(quantity);
        const val = parseFloat(amount);
        const cards = [];

        for (let i = 0; i < qty; i++) {
            cards.push({
                code: generateCode(),
                pin: generatePin(),
                amount: val,
                is_claimed: false
            });
        }

        const { data, error } = await supabase
            .from('gift_cards')
            .insert(cards)
            .select();

        if (error) {
            addToast(`Error generating cards: ${error.message}`, 'error');
        } else {
            addToast(`${qty} Gift Cards generated successfully`, 'success');
            setGiftCards([...(data || []), ...giftCards]);
            setShowForm(false);
        }
        setGenerating(false);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        addToast('Copied to clipboard', 'success');
    };

    return (
        <AdminLayout>
            <motion.div
                className="space-y-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gift Cards</h1>
                        <p className="text-slate-500 text-lg font-medium mt-1">Generate and manage digital vouchers</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowForm(!showForm)}
                        className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition-all ${showForm
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            : 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white hover:shadow-primary-500/30'
                            }`}
                    >
                        {showForm ? 'Cancel Generation' : (
                            <>
                                <Plus className="w-5 h-5" />
                                <span>Generate Cards</span>
                            </>
                        )}
                    </motion.button>
                </div>

                {/* Generator Form */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, y: -20 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -20 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 shadow-sm border border-white/40 mb-8 overflow-hidden relative"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />
                            <div className="relative z-10 flex flex-col lg:flex-row gap-8">
                                <div className="lg:w-1/3">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-4">
                                        <Gift className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900">Bulk Generator</h3>
                                    <p className="text-slate-500 mt-2 leading-relaxed">
                                        Create multiple gift cards at once with secure PINS. These can be distributed immediately after generation.
                                    </p>
                                </div>
                                <form onSubmit={handleGenerate} className="lg:flex-1 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Amount (₹)</label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                                <input
                                                    required
                                                    type="number"
                                                    className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                    value={amount}
                                                    onChange={e => setAmount(e.target.value)}
                                                    min="1"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</label>
                                            <div className="relative">
                                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    required
                                                    type="number"
                                                    className="w-full pl-10 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                    value={quantity}
                                                    onChange={e => setQuantity(e.target.value)}
                                                    min="1"
                                                    max="50"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <button
                                            type="submit"
                                            disabled={generating}
                                            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {generating ? 'Processing...' : (
                                                <>
                                                    Generate {quantity} Cards
                                                    <Sparkles className="w-5 h-5 text-yellow-400" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* List */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : giftCards.length === 0 ? (
                    <motion.div variants={item} className="text-center py-20">
                        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Gift className="w-12 h-12 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">No Gift Cards generated</h3>
                        <p className="text-slate-500 mt-2">Generate your first batch of digital vouchers.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={container} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {giftCards.map((card) => (
                            <motion.div
                                key={card.id}
                                variants={item}
                                layout
                                className="group relative bg-white/80 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => copyToClipboard(`Code: ${card.code}\nPIN: ${card.pin}`)}
                                        className="p-2 bg-slate-100 hover:bg-white text-slate-500 hover:text-primary-600 rounded-xl shadow-sm transition-colors"
                                        title="Copy Details"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-indigo-100 to-transparent rounded-full opacity-50" />

                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                            <CreditCard className="w-5 h-5 text-indigo-500" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Balance</p>
                                            <p className="text-2xl font-black text-slate-900">₹{card.amount}</p>
                                        </div>
                                        {card.is_claimed ? (
                                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3" /> Claimed
                                            </span>
                                        ) : (
                                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1">
                                                Active
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 font-mono text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-bold">CODE</span>
                                            <span className="text-slate-800 font-bold tracking-wide select-all">{card.code}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-bold">PIN</span>
                                            <span className="text-slate-800 font-bold tracking-widest select-all">{card.pin}</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-400">
                                        <span>Generated on {new Date(card.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </motion.div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
