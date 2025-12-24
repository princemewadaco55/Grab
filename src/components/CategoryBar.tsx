import { Smartphone, Shirt, ShoppingBag, Home, Dumbbell, Book, Gamepad2, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

// Category list with color themes for visual appeal
const categories = [
    { id: '1', name: 'Mobiles', slug: 'electronics', icon: Smartphone, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
    { id: '2', name: 'Fashion', slug: 'fashion', icon: Shirt, color: 'from-pink-500 to-rose-500', bgColor: 'bg-pink-50', textColor: 'text-pink-600' },
    { id: '3', name: 'Grocery', slug: 'groceries', icon: ShoppingBag, color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-50', textColor: 'text-green-600' },
    { id: '4', name: 'Home', slug: 'home-living', icon: Home, color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-50', textColor: 'text-amber-600' },
    { id: '6', name: 'Sports', slug: 'sports-fitness', icon: Dumbbell, color: 'from-red-500 to-rose-600', bgColor: 'bg-red-50', textColor: 'text-red-600' },
    { id: '7', name: 'Books', slug: 'books-media', icon: Book, color: 'from-purple-500 to-violet-600', bgColor: 'bg-purple-50', textColor: 'text-purple-600' },
    { id: '8', name: 'Toys', slug: 'gaming', icon: Gamepad2, color: 'from-indigo-500 to-blue-600', bgColor: 'bg-indigo-50', textColor: 'text-indigo-600' },
    { id: '9', name: 'Gifts', slug: 'gifts', icon: Gift, color: 'from-teal-500 to-cyan-500', bgColor: 'bg-teal-50', textColor: 'text-teal-600' },
];

export default function CategoryBar() {
    return (
        <div className="bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] border-b border-gray-100">
            <div className="container mx-auto px-4 max-w-[1600px]">
                <div className="flex items-center justify-center gap-2 md:gap-4 lg:gap-8 overflow-x-auto py-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {categories.map((cat) => {
                        const IconComponent = cat.icon;
                        return (
                            <Link
                                key={cat.id}
                                to={`/category/${cat.slug}`}
                                className="flex flex-col items-center gap-2 min-w-[80px] group cursor-pointer transition-all duration-300 hover:-translate-y-1"
                            >
                                {/* Circular Icon Container with Gradient */}
                                <div className={`w-16 h-16 md:w-18 md:h-18 rounded-full ${cat.bgColor} flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:scale-110 border-2 border-transparent group-hover:border-white group-hover:ring-2 group-hover:ring-offset-2 group-hover:ring-current ${cat.textColor}`}>
                                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-md`}>
                                        <IconComponent size={24} className="text-white" strokeWidth={2} />
                                    </div>
                                </div>
                                {/* Category Name */}
                                <span className={`text-xs md:text-sm font-semibold text-gray-700 group-hover:${cat.textColor} whitespace-nowrap transition-colors duration-300`}>
                                    {cat.name}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
