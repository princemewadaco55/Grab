import { Smartphone, Shirt, ShoppingBag, Home, Utensils, Dumbbell, Book, Gamepad2, Gift } from 'lucide-react';
import { Link } from 'react-router';

// Dense category list for the top bar
const categories = [
    { id: '1', name: 'Mobiles', slug: 'electronics', icon: Smartphone, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff23?q=80&w=200&auto=format&fit=crop' },
    { id: '2', name: 'Fashion', slug: 'fashion', icon: Shirt, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=200&auto=format&fit=crop' },
    { id: '3', name: 'Grocery', slug: 'groceries', icon: ShoppingBag, image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200&auto=format&fit=crop' },
    { id: '4', name: 'Home', slug: 'home-living', icon: Home, image: 'https://images.unsplash.com/photo-1583847661884-3883d81a0694?q=80&w=200&auto=format&fit=crop' },
    { id: '5', name: 'Food', slug: 'food-dining', icon: Utensils, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=200&auto=format&fit=crop' },
    { id: '6', name: 'Sports', slug: 'sports-fitness', icon: Dumbbell, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=200&auto=format&fit=crop' },
    { id: '7', name: 'Books', slug: 'books-media', icon: Book, image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=200&auto=format&fit=crop' },
    { id: '8', name: 'Toys', slug: 'gaming', icon: Gamepad2, image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?q=80&w=200&auto=format&fit=crop' },
    { id: '9', name: 'Gifts', slug: 'gifts', icon: Gift, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&auto=format&fit=crop' },
];

export default function CategoryBar() {
    return (
        <div className="bg-white border-b border-gray-100 py-3 sticky top-[72px] md:top-[80px] z-30 shadow-sm">
            <div className="container mx-auto px-4">
                <div className="flex overflow-x-auto gap-4 md:gap-8 pb-2 md:pb-0 md:justify-center [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] snap-x">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            to={`/category/${cat.slug}`}
                            className="flex flex-col items-center gap-2 min-w-[64px] md:min-w-[80px] snap-center cursor-pointer group"
                        >
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gray-50 border border-gray-100 p-1 group-hover:border-primary-200 transition-colors overflow-hidden">
                                <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                                />
                            </div>
                            <span className="text-xs md:text-sm font-bold text-gray-700 group-hover:text-primary-600 whitespace-nowrap">
                                {cat.name}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
