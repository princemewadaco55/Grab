import { X, Check, Star } from 'lucide-react';

interface FilterState {
    priceRange: [number, number];
    categories: string[];
    minRating: number;
    inStockOnly: boolean;
    sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
}

interface ProductFiltersProps {
    isOpen: boolean;
    onClose: () => void;
    filters: FilterState;
    setFilters: (filters: FilterState) => void;
    minPrice?: number;
    maxPrice?: number;
}

export default function ProductFilters({
    isOpen,
    onClose,
    filters,
    setFilters,
    minPrice = 0,
    maxPrice = 200000
}: ProductFiltersProps) {
    const categories = ['Electronics', 'Fashion', 'Groceries', 'Home & Living'];

    const handleCategoryToggle = (category: string) => {
        setFilters({
            ...filters,
            categories: filters.categories.includes(category)
                ? filters.categories.filter(c => c !== category)
                : [...filters.categories, category]
        });
    };

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={onClose}
                />
            )}

            {/* Filter Sidebar */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out overflow-y-auto
                lg:relative lg:transform-none lg:w-72 lg:shadow-none lg:z-0 lg:bg-transparent lg:block
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-6 space-y-8 bg-white lg:rounded-3xl lg:border lg:border-gray-100/50 lg:shadow-sm">
                    {/* Header */}
                    <div className="flex items-center justify-between lg:hidden">
                        <h2 className="text-xl font-black text-gray-900">Filters</h2>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Sort By */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-4">Sort By</h3>
                        <select
                            value={filters.sortBy}
                            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                            className="w-full p-3 rounded-xl bg-gray-50 border-none font-bold text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                        >
                            <option value="featured">Featured</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="rating">Top Rated</option>
                        </select>
                    </div>

                    <hr className="border-gray-100" />

                    {/* Price Range */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-4">Price Range</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="space-y-1 flex-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Min</label>
                                    <input
                                        type="number"
                                        value={filters.priceRange[0]}
                                        onChange={(e) => setFilters({
                                            ...filters,
                                            priceRange: [Number(e.target.value), filters.priceRange[1]]
                                        })}
                                        className="w-full p-2 rounded-lg bg-gray-50 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                                <div className="space-y-1 flex-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Max</label>
                                    <input
                                        type="number"
                                        value={filters.priceRange[1]}
                                        onChange={(e) => setFilters({
                                            ...filters,
                                            priceRange: [filters.priceRange[0], Number(e.target.value)]
                                        })}
                                        className="w-full p-2 rounded-lg bg-gray-50 text-sm font-bold outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                            </div>
                            <input
                                type="range"
                                min={minPrice}
                                max={maxPrice}
                                step={1000}
                                value={filters.priceRange[1]}
                                onChange={(e) => setFilters({
                                    ...filters,
                                    priceRange: [filters.priceRange[0], Number(e.target.value)]
                                })}
                                className="w-full accent-primary-600 h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>

                    <hr className="border-gray-100" />

                    {/* Categories */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-4">Categories</h3>
                        <div className="space-y-2">
                            {categories.map(category => (
                                <button
                                    key={category}
                                    onClick={() => handleCategoryToggle(category)}
                                    className="flex items-center justify-between w-full group"
                                >
                                    <span className={`text-sm font-bold transition-colors ${filters.categories.includes(category) ? 'text-primary-600' : 'text-gray-600 group-hover:text-gray-900'
                                        }`}>
                                        {category}
                                    </span>
                                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${filters.categories.includes(category)
                                        ? 'bg-primary-600 border-primary-600 text-white'
                                        : 'border-gray-200 group-hover:border-primary-400'
                                        }`}>
                                        {filters.categories.includes(category) && <Check size={14} strokeWidth={4} />}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <hr className="border-gray-100" />

                    {/* Rating */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-4">Minimum Rating</h3>
                        <div className="flex flex-col gap-2">
                            {[4, 3, 2, 1].map((rating) => (
                                <button
                                    key={rating}
                                    onClick={() => setFilters({ ...filters, minRating: rating === filters.minRating ? 0 : rating })}
                                    className={`flex items-center gap-2 p-2 rounded-lg transition-all ${filters.minRating === rating ? 'bg-primary-50 ring-1 ring-primary-100' : 'hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                size={14}
                                                className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs font-bold text-gray-500">& Up</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <hr className="border-gray-100" />

                    {/* Stock switch */}
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-gray-700 cursor-pointer" htmlFor="stock-switch">
                            In Stock Only
                        </label>
                        <button
                            id="stock-switch"
                            onClick={() => setFilters({ ...filters, inStockOnly: !filters.inStockOnly })}
                            className={`w-11 h-6 rounded-full transition-colors relative ${filters.inStockOnly ? 'bg-primary-600' : 'bg-gray-200'
                                }`}
                        >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm absolute top-1 transition-transform ${filters.inStockOnly ? 'left-6' : 'left-1'
                                }`} />
                        </button>
                    </div>

                    {/* Reset Button */}
                    <button
                        onClick={() => setFilters({
                            priceRange: [0, maxPrice],
                            categories: [],
                            minRating: 0,
                            inStockOnly: false,
                            sortBy: 'featured'
                        })}
                        className="w-full py-3 rounded-xl border-2 border-gray-100 text-gray-500 font-bold text-xs uppercase tracking-widest hover:border-gray-200 hover:text-gray-900 transition-all"
                    >
                        Reset Filters
                    </button>
                </div>
            </aside>
        </>
    );
}
