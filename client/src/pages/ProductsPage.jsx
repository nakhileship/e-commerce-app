import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  PackageCheck, 
  AlertCircle,
  Plus, 
  Minus,
  Sparkles
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [quantities, setQuantities] = useState({});
  const [orderingId, setOrderingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      toast.error('Failed to load categories');
    }
  }, [toast]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const url = selectedCategory
        ? `/api/products?category=${selectedCategory}`
        : '/api/products';
      const res = await api.get(url);
      setProducts(res.data);

      // Default quantity to 1 for all fetched products
      const initialQty = {};
      res.data.forEach((p) => {
        initialQty[p.id] = 1;
      });
      setQuantities((prev) => ({ ...initialQty, ...prev }));
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, toast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleQtyChange = (productId, delta, currentStock) => {
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = current + delta;
      if (next < 1) return prev;
      if (next > currentStock) {
        toast.info(`Cannot select more than available stock (${currentStock})`);
        return prev;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleDirectQtyInput = (productId, value, currentStock) => {
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 1) {
      setQuantities((prev) => ({ ...prev, [productId]: 1 }));
    } else if (parsed > currentStock) {
      setQuantities((prev) => ({ ...prev, [productId]: currentStock }));
      toast.info(`Adjusted to maximum available stock (${currentStock})`);
    } else {
      setQuantities((prev) => ({ ...prev, [productId]: parsed }));
    }
  };

  const handleBuyNow = async (product) => {
    const qty = quantities[product.id] || 1;
    if (qty < 1) {
      toast.error('Quantity must be at least 1');
      return;
    }
    if (qty > product.stock) {
      toast.error(`Insufficient stock for ${product.name}`);
      return;
    }

    try {
      setOrderingId(product.id);
      const payload = {
        items: [
          {
            productId: product.id,
            quantity: qty
          }
        ]
      };

      const res = await api.post('/api/orders', payload);
      toast.success(`Order placed successfully! Total: $${Number(res.data.total_amount).toFixed(2)}`);

      // Refresh product list so stock updates immediately
      await fetchProducts();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to place order';
      toast.error(errorMsg);
    } finally {
      setOrderingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Explore Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Discover premium items with real-time stock and instant checkout.
          </p>
        </div>

        {/* Category Filter Pills / Dropdown */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all shrink-0 ${
              selectedCategory === ''
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all shrink-0 ${
                selectedCategory === String(cat.id)
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-gray-500">Loading catalog...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300 p-8">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <PackageCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No products found</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            {selectedCategory
              ? 'No products found in this category. Try selecting another category.'
              : 'The product catalog is currently empty. Run the seed script or create one as admin.'}
          </p>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory('')}
              className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 text-sm font-semibold rounded-lg hover:bg-indigo-100 transition"
            >
              Show all products
            </button>
          )}
        </div>
      ) : (
        /* Responsive Grid: 1 col on mobile (>=375px), 2 on tablet, 3-4 on desktop */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => {
            const isOutOfStock = product.stock <= 0;
            const currentQty = quantities[product.id] || 1;
            const isOrdering = orderingId === product.id;

            // Image URL logic: VITE_API_URL + product.image, fallback to placeholder
            const imageUrl = product.image ? `${API_URL}${product.image}` : null;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden flex flex-col transition-all duration-200"
              >
                {/* Product Image */}
                <div className="relative aspect-square w-full bg-gray-100 flex items-center justify-center overflow-hidden group">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/400x400/e2e8f0/475569?text=Product+Image';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50/70 to-slate-100 text-slate-400 p-4 text-center">
                      <ShoppingBag className="w-12 h-12 text-indigo-300 mb-2 stroke-[1.5]" />
                      <span className="text-xs font-medium text-slate-500">No Image Available</span>
                    </div>
                  )}

                  {/* Category Badge */}
                  {product.category && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-indigo-900 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                      {product.category.name}
                    </span>
                  )}

                  {/* Stock Indicator Badge */}
                  <span
                    className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${
                      isOutOfStock
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : product.stock <= 5
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
                  </span>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base line-clamp-2 leading-snug">
                      {product.name}
                    </h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-2xl font-black text-indigo-600">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      <span className="text-xs text-gray-400">USD</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 space-y-3">
                    {/* Quantity Selector */}
                    {!isOutOfStock && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500">Quantity</span>
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(product.id, -1, product.stock)}
                            disabled={currentQty <= 1 || isOrdering}
                            className="p-1.5 text-gray-600 hover:bg-gray-200 disabled:opacity-40 transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={product.stock}
                            value={currentQty}
                            onChange={(e) =>
                              handleDirectQtyInput(product.id, e.target.value, product.stock)
                            }
                            disabled={isOrdering}
                            className="w-12 text-center text-xs font-semibold bg-transparent focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleQtyChange(product.id, 1, product.stock)}
                            disabled={currentQty >= product.stock || isOrdering}
                            className="p-1.5 text-gray-600 hover:bg-gray-200 disabled:opacity-40 transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Buy Now Button */}
                    <button
                      type="button"
                      disabled={isOutOfStock || isOrdering}
                      onClick={() => handleBuyNow(product)}
                      className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all duration-150 ${
                        isOutOfStock
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]'
                      }`}
                    >
                      {isOrdering ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : isOutOfStock ? (
                        <span>Out of Stock</span>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>Buy Now • ${(Number(product.price) * currentQty).toFixed(2)}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
