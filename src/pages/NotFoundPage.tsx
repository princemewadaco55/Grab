import { Link } from 'react-router-dom';
import { Home, Search, Ghost } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function NotFoundPage() {
    return (
        <div className="min-h-screen bg-mesh flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-2xl w-full text-center">
                    <div className="mb-8 inline-flex items-center justify-center h-40 w-40 rounded-full bg-white shadow-2xl animate-float">
                        <Ghost size={80} className="text-primary-500" />
                    </div>

                    <h1 className="mb-4 text-7xl font-black text-gray-900">404</h1>
                    <h2 className="mb-6 text-3xl font-bold text-gray-800">Oops! Page not found.</h2>
                    <p className="mb-10 text-lg text-gray-600 leading-relaxed">
                        It seems like the page you are looking for has vanished into thin air.
                        Don't worry, even the best shoppers get lost sometimes.
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            to="/"
                            className="btn-ripple flex items-center gap-2 rounded-2xl bg-primary-600 px-8 py-4 text-sm font-black text-white shadow-xl transition-all hover:bg-primary-700 active:scale-95"
                        >
                            <Home size={18} />
                            <span>GO BACK HOME</span>
                        </Link>
                        <Link
                            to="/category/electronics"
                            className="rounded-2xl border-2 border-gray-200 bg-white px-8 py-4 text-sm font-black text-gray-700 shadow-sm transition-all hover:border-primary-500 hover:text-primary-600 active:scale-95"
                        >
                            <span>EXPLORE ELECTRONICS</span>
                        </Link>
                    </div>

                    <div className="mt-16 pt-12 border-t border-gray-100">
                        <p className="mb-4 text-sm font-bold text-gray-400 uppercase tracking-widest">
                            Need help finding something?
                        </p>
                        <div className="max-w-md mx-auto relative group">
                            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search our premium collection..."
                                className="w-full rounded-2xl bg-white border-2 border-gray-100 py-4 pl-12 pr-4 outline-none transition-all focus:border-primary-100 focus:ring-4 focus:ring-primary-50/50"
                            />
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
