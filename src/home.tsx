import { useEffect, useState } from "react";
import { Heart, ShoppingCart, User, Search } from "lucide-react";
import { supabase } from "./supabase";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string | null;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    await Promise.all([fetchProducts(), fetchWishlist()]);
    setLoading(false);
  };

  const fetchProducts = async () => {
    const { data } = await supabase.from("products").select("*").order("name");
    if (data) setProducts(data);
  };

  const fetchWishlist = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("wishlist")
      .select("product_id")
      .eq("user_id", user.id);

    if (data) setWishlist(data.map((i) => i.product_id));
  };

  const toggleWishlist = async (productId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return alert("Please login first");

    if (wishlist.includes(productId)) {
      await supabase
        .from("wishlist")
        .delete()
        .eq("product_id", productId)
        .eq("user_id", user.id);
      setWishlist(wishlist.filter((id) => id !== productId));
    } else {
      await supabase.from("wishlist").insert({
        product_id: productId,
        user_id: user.id,
      });
      setWishlist([...wishlist, productId]);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-lg font-semibold text-indigo-600">
        Loading products…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-indigo-600">
            Grab
          </h1>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-700">
            <a className="hover:text-indigo-600 transition" href="#">Home</a>
            <a className="hover:text-indigo-600 transition" href="#">Electronics</a>
            <a className="hover:text-indigo-600 transition" href="#">Fashion</a>
            <a className="hover:text-indigo-600 transition" href="#">Groceries</a>
          </div>

          <div className="flex items-center gap-5 text-gray-600">
            <Heart size={20} className="cursor-pointer hover:text-red-500 transition" />
            <ShoppingCart size={20} className="cursor-pointer hover:text-indigo-600 transition" />
            <User size={20} className="cursor-pointer hover:text-indigo-600 transition" />
          </div>
        </div>
      </header>

      {/* ================= SEARCH ================= */}
      <div className="mx-auto mt-10 max-w-3xl px-6">
        <div className="flex items-center rounded-2xl bg-white shadow-md border focus-within:ring-2 focus-within:ring-indigo-500 transition">
          <Search size={18} className="ml-4 text-gray-400" />
          <input
            className="w-full px-4 py-4 outline-none text-sm"
            placeholder="Search products, brands, categories…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ================= PRODUCTS ================= */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        <h2 className="mb-10 text-2xl font-bold tracking-tight text-gray-800">
          Featured Products
        </h2>

        {filteredProducts.length === 0 ? (
          <p className="text-gray-500">No products found.</p>
        ) : (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group relative overflow-hidden rounded-3xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 backdrop-blur transition hover:scale-110"
                >
                  <Heart
                    size={18}
                    className={
                      wishlist.includes(product.id)
                        ? "text-red-500 fill-red-500"
                        : "text-gray-400"
                    }
                  />
                </button>

                {/* Image */}
                <div className="flex h-52 items-center justify-center bg-gray-100">
                  <img
                    src={product.image || "https://via.placeholder.com/300x300"}
                    alt={product.name}
                    className="h-36 object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </div>

                {/* Info */}
                <div className="p-6">
                  <h3 className="text-sm font-medium text-gray-700 line-clamp-2">
                    {product.name}
                  </h3>

                  <p className="mt-3 text-lg font-bold text-indigo-600">
                    ₹{product.price}
                  </p>

                  <button className="mt-5 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 hover:shadow-md active:scale-95">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
