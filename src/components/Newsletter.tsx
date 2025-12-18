import { Send, Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function Newsletter() {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            setSubscribed(true);
            setTimeout(() => {
                setEmail('');
                setSubscribed(false);
            }, 3000);
        }
    };

    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 py-16 md:py-20">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white blur-3xl"></div>
                <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-white blur-3xl"></div>
            </div>

            <div className="relative mx-auto max-w-4xl px-6 text-center">
                {/* Icon */}
                <div className="mb-6 inline-flex items-center justify-center rounded-full bg-white/20 p-4 backdrop-blur-sm animate-bounce-in">
                    <Sparkles size={32} className="text-white" />
                </div>

                {/* Heading */}
                <h2 className="mb-4 text-3xl font-extrabold text-white md:text-4xl">
                    Stay Updated with Our Latest Deals
                </h2>
                <p className="mb-8 text-lg text-white/90">
                    Subscribe to our newsletter and get exclusive offers, new arrivals, and special discounts delivered to your inbox.
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mx-auto max-w-md">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            className="flex-1 rounded-xl px-6 py-4 text-gray-900 outline-none transition-all focus:ring-4 focus:ring-white/50"
                            required
                        />
                        <button
                            type="submit"
                            disabled={subscribed}
                            className="flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 font-semibold text-primary-700 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95 disabled:opacity-50"
                        >
                            {subscribed ? (
                                <>
                                    <span>✓ Subscribed!</span>
                                </>
                            ) : (
                                <>
                                    <Send size={18} />
                                    <span>Subscribe</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>

                {/* Privacy Note */}
                <p className="mt-4 text-sm text-white/70">
                    We respect your privacy. Unsubscribe at any time.
                </p>
            </div>
        </section>
    );
}
