import React, { useState, useEffect } from 'react';
import { api } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { ClipboardList, User, Package, Calendar, DollarSign, ShieldAlert } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/orders');
        setOrders(res.data);
      } catch (err) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [toast]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              All Customer Orders
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Overview of all customer purchases, order items, buyer details, and timestamps.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-2xl border border-gray-200">
          <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-base font-semibold text-gray-800">No orders placed yet</p>
          <p className="text-xs text-gray-400 mt-1">Orders will appear here as soon as users place them.</p>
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
                {/* Header bar with User details, order ID, and date */}
                <div className="bg-gray-50/90 px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div>
                      <span className="text-xs text-gray-500 block font-medium">Order</span>
                      <span className="font-bold text-gray-900">#{order.id}</span>
                    </div>

                    <div className="border-l border-gray-300 pl-4">
                      <span className="text-xs text-gray-500 block font-medium">Customer</span>
                      <span className="font-semibold text-gray-900">{order.user?.name || 'Unknown'}</span>
                      <span className="text-xs text-gray-500 ml-1">({order.user?.email || 'N/A'})</span>
                    </div>

                    <div className="border-l border-gray-300 pl-4">
                      <span className="text-xs text-gray-500 block font-medium">Placed At</span>
                      <span className="text-gray-700">{formattedDate}</span>
                    </div>

                    <div className="border-l border-gray-300 pl-4">
                      <span className="text-xs text-gray-500 block font-medium">Status</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 uppercase">
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-gray-500 block font-medium">Total Amount</span>
                    <span className="text-lg font-black text-indigo-600">
                      ${Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Items breakdown */}
                <div className="divide-y divide-gray-100 px-6">
                  {order.items?.map((item) => {
                    const product = item.product;
                    const itemImageUrl = product?.image ? `${API_URL}${product.image}` : null;
                    const lineTotal = (Number(item.unit_price) * item.quantity).toFixed(2);

                    return (
                      <div key={item.id} className="py-3.5 flex items-center justify-between gap-4 text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200 flex items-center justify-center">
                            {itemImageUrl ? (
                              <img
                                src={itemImageUrl}
                                alt={product?.name || 'Product'}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://placehold.co/80x80/e2e8f0/475569?text=Item';
                                }}
                              />
                            ) : (
                              <Package className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800">
                              {product?.name || `Product #${item.productId}`}
                            </div>
                            <div className="text-xs text-gray-500">
                              Qty: <span className="font-semibold">{item.quantity}</span> &times; ${Number(item.unit_price).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="font-bold text-gray-900">${lineTotal}</div>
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
