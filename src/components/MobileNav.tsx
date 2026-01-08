import { Home, Search, ShoppingCart, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../hooks/useCart';

export default function MobileNav() {
    const { itemCount } = useCart();

    const navItems = [
        { name: 'Home', path: '/', icon: Home },
        { name: 'Search', path: '/search', icon: Search },
        { name: 'Cart', path: '/checkout', icon: ShoppingCart, badge: itemCount },
        { name: 'Profile', path: '/profile', icon: User },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe">
            {/* Glass Container */}
            <div className="mx-4 mb-4 rounded-[2rem] bg-white/80 backdrop-blur-xl border border-white/50 shadow-premium">
                <div className="flex items-center justify-around p-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={({ isActive }) => `
                                    relative flex flex-col items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300
                                    ${isActive
                                        ? 'text-primary-600 bg-primary-50 shadow-inner'
                                        : 'text-gray-400 hover:text-primary-500 hover:bg-white/50'
                                    }
                                `}
                            >
                                <div className="relative">
                                    <Icon size={24} strokeWidth={2.5} className="transition-transform duration-300 active:scale-90" />
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-black text-white ring-2 ring-white animate-bounce">
                                            {item.badge > 9 ? '9+' : item.badge}
                                        </span>
                                    )}
                                </div>
                                <span className="text-[10px] font-black mt-1 tracking-wide">{item.name}</span>
                            </NavLink>
                        );
                    })}
                </div>
            </div>

            {/* Backdrop Gradient for readability */}
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-gray-50/90 to-transparent -z-10 pointer-events-none"></div>
        </nav>
    );
}
