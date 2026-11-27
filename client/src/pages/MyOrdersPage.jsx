import React, { useState, useEffect } from 'react';
import { api } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Package, Clock, CheckCircle, Calendar, DollarSign, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/orders/mine');
        setOrders(res.data);
      } catch (err) {
        toast.error('Failed to load your orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [toast]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 pb-4 border-b border-gray-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          My Order History
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review your previous orders, purchased items, and transaction details.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-gray-500">Retrieving your orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300 p-8">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No orders placed yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            You haven't placed any orders yet. Check out our store and pick your favorites!
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
              >
                {/* Order Top Bar */}
                <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 block text-xs font-medium">Order Number</span>
                      <span className="font-bold text-gray-900">#{order.id}</span>
                    </div>
                    <div className="border-l border-gray-300 pl-4">
                      <span className="text-gray-500 block text-xs font-medium">Date Placed</span>
                      <span className="text-gray-700 font-medium">{formattedDate}</span>
                    </div>
                    <div className="border-l border-gray-300 pl-4">
                      <span className="text-gray-500 block text-xs font-medium">Status</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-gray-500 block text-xs font-medium">Total Amount</span>
                    <span className="text-lg font-black text-indigo-600">
                      ${Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="divide-y divide-gray-100 px-6">
                  {order.items?.map((item) => {
                    const product = item.product;
                    const itemImageUrl = product?.image ? `${API_URL}${product.image}` : null;
                    const subtotal = (Number(item.unit_price) * item.quantity).toFixed(2);

                    return (
                      <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-gray-200">
                            {itemImageUrl ? (
                              <img
                                src={itemImageUrl}
                                alt={product?.name || 'Product'}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://placehold.co/100x100/e2e8f0/475569?text=Item';
                                }}
                              />
                            ) : (
                              <Package className="w-6 h-6 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 line-clamp-1">
                              {product?.name || `Product #${item.productId}`}
                            </h4>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Quantity: <span className="font-semibold text-gray-700">{item.quantity}</span> &times; ${Number(item.unit_price).toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold text-gray-900">${subtotal}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
