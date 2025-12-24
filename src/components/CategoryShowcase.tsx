import { Smartphone, Shirt, ShoppingBag, Home, Utensils, Dumbbell, Book, Gamepad2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
    { id: '1', name: 'Electronics', slug: 'electronics', icon: Smartphone, color: 'bg-blue-50 text-blue-600', hoverColor: 'group-hover:bg-blue-600' },
    { id: '2', name: 'Fashion', slug: 'fashion', icon: Shirt, color: 'bg-rose-50 text-rose-600', hoverColor: 'group-hover:bg-rose-600' },
    { id: '3', name: 'Groceries', slug: 'groceries', icon: ShoppingBag, color: 'bg-emerald-50 text-emerald-600', hoverColor: 'group-hover:bg-emerald-600' },
    { id: '4', name: 'Home & Living', slug: 'home-living', icon: Home, color: 'bg-purple-50 text-purple-600', hoverColor: 'group-hover:bg-purple-600' },
    { id: '5', name: 'Food & Dining', slug: 'food-dining', icon: Utensils, color: 'bg-orange-50 text-orange-600', hoverColor: 'group-hover:bg-orange-600' },
    { id: '6', name: 'Sports & Fitness', slug: 'sports-fitness', icon: Dumbbell, color: 'bg-teal-50 text-teal-600', hoverColor: 'group-hover:bg-teal-600' },
    { id: '7', name: 'Books & Media', slug: 'books-media', icon: Book, color: 'bg-indigo-50 text-indigo-600', hoverColor: 'group-hover:bg-indigo-600' },
    { id: '8', name: 'Gaming', slug: 'gaming', icon: Gamepad2, color: 'bg-violet-50 text-violet-600', hoverColor: 'group-hover:bg-violet-600' },
];

interface CategoryShowcaseProps {
    onCategoryClick?: (category: string) => void;
}

export default function CategoryShowcase({ onCategoryClick }: CategoryShowcaseProps) {
    return (
        <section className="py-24 relative overflow-hidden">
            {/* Background Decorative Element */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-50 rounded-full blur-[100px] -z-10 opacity-30"></div>

            <div className="mx-auto max-w-7xl px-6">
                {/* Section Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 animate-reveal">
                    <div className="max-w-xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-[10px] font-black uppercase tracking-widest mb-4">
                            Explore
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                            Shop by <span className="gradient-text">Category</span>
                        </h2>
                    </div>
                    <p className="text-gray-500 font-medium max-w-xs md:text-right">
                        Explore our wide range of products across 20+ specialized categories.
                    </p>
                </div>

                {/* Category Grid / Slider */}
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 -mx-6 px-6 md:grid md:grid-cols-4 md:gap-6 md:pb-0 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {categories.map((category, index) => {
                        const Icon = category.icon;
                        const content = (
                            <div className="h-full flex flex-col items-center justify-center gap-6 relative z-10 transition-all duration-500">
                                <div className={`w-20 h-20 rounded-3xl ${category.color} ${category.hoverColor} group-hover:text-white flex items-center justify-center shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6 group-hover:shadow-xl`}>
                                    <Icon size={32} strokeWidth={1.5} />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-base font-black text-gray-900 mb-1 group-hover:text-primary-600 transition-colors whitespace-nowrap">
                                        {category.name}
                                    </h3>
                                    <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-gray-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                                        <span>SEE COLLECTION</span>
                                        <ArrowRight size={10} />
                                    </div>
                                </div>
                            </div>
                        );

                        // Card Classes
                        const className = "group relative overflow-hidden rounded-[2.5rem] bg-white p-8 border border-gray-50 transition-all duration-500 hover:shadow-premium animate-reveal h-[240px] min-w-[200px] md:min-w-0 flex-shrink-0 snap-center";

                        if (onCategoryClick) {
                            return (
                                <div
                                    key={category.id}
                                    onClick={() => onCategoryClick(category.name)}
                                    className={`${className} cursor-pointer`}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    {content}
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={category.id}
                                to={`/category/${category.slug}`}
                                className={className}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                {content}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
