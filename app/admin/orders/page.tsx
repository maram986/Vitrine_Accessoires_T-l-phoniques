'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Package } from 'lucide-react';
import { orderApi } from '@/lib/api';
import { Order } from '@/types';
import toast from 'react-hot-toast';

const statusConfig: Record<string, { label: string; color: string }> = {
  PENDING:    { label: 'En attente',      color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  CONFIRMED:  { label: 'Confirmée',       color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  PROCESSING: { label: 'En préparation',  color: 'text-purple-400 bg-purple-400/10 border-purple-400/20' },
  SHIPPED:    { label: 'Expédiée',        color: 'text-primary-400 bg-primary-400/10 border-primary-400/20' },
  DELIVERED:  { label: 'Livrée',          color: 'text-green-400 bg-green-400/10 border-green-400/20' },
  CANCELLED:  { label: 'Annulée',         color: 'text-red-400 bg-red-400/10 border-red-400/20' },
};

const statusFlow = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetch = async () => {
    setLoading(true);
    try { const r = await orderApi.getAllAdmin({ page, size: 15 }); setOrders(r.data); }
    catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page]);

  const handleStatusChange = async (orderId: number, status: string) => {
    setUpdatingId(orderId);
    try {
      await orderApi.updateStatus(orderId, status);
      toast.success('Statut mis à jour !');
      fetch();
    } catch { toast.error('Erreur mise à jour'); }
    finally { setUpdatingId(null); }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Commandes</h1>
        <p className="text-gray-500">{orders?.totalElements || 0} commande(s) au total</p>
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex items-center gap-4">
              <div className="w-10 h-10 bg-white/5 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/5 rounded w-1/3" />
                <div className="h-3 bg-white/5 rounded w-1/4" />
              </div>
              <div className="h-6 w-24 bg-white/5 rounded-full" />
              <div className="h-6 w-20 bg-white/5 rounded" />
            </div>
          ))
        ) : orders?.content.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={40} className="text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Aucune commande</p>
          </div>
        ) : (
          orders?.content.map((order: Order) => {
            const st = statusConfig[order.status] || statusConfig.PENDING;
            const isOpen = expanded === order.id;

            return (
              <div key={order.id} className="card overflow-hidden">
                <div className="flex items-center gap-4 p-4">
                  {/* Toggle */}
                  <button onClick={() => setExpanded(isOpen ? null : order.id)}
                    className="text-gray-500 hover:text-white transition-colors">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {/* ID + date */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-display font-semibold text-sm">Commande #{order.id}</p>
                    <p className="text-gray-500 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Address */}
                  <div className="hidden md:block text-sm text-gray-400 max-w-[200px] truncate">
                    {order.shippingCity || order.shippingAddress}
                  </div>

                  {/* Total */}
                  <span className="font-bold text-white text-sm shrink-0">{order.totalAmount.toFixed(2)} DT</span>

                  {/* Status badge */}
                  <span className={`badge border ${st.color} shrink-0`}>{st.label}</span>

                  {/* Status selector */}
                  <select
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={e => handleStatusChange(order.id, e.target.value)}
                    className="bg-[#1a1a1a] border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-primary-500 disabled:opacity-50 shrink-0"
                  >
                    {statusFlow.map(s => (
                      <option key={s} value={s}>{statusConfig[s]?.label || s}</option>
                    ))}
                  </select>
                </div>

                {/* Expanded items */}
                {isOpen && (
                  <div className="border-t border-white/5 p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Items */}
                      <div>
                        <p className="text-gray-500 text-xs font-medium uppercase tracking-wide mb-3">Articles</p>
                        <div className="space-y-2">
                          {order.items?.map(item => (
                            <div key={item.id} className="flex items-center gap-3">
                              <div className="relative w-10 h-10 bg-[#1a1a1a] rounded-lg overflow-hidden shrink-0">
                                {item.productImageUrl
                                  ? <Image src={item.productImageUrl} alt={item.productName} fill className="object-cover" />
                                  : <Package size={14} className="absolute inset-0 m-auto text-gray-700" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-xs font-medium truncate">{item.productName}</p>
                                <p className="text-gray-500 text-xs">{item.quantity} × {item.unitPrice.toFixed(2)} DT</p>
                              </div>
                              <span className="text-white text-xs font-bold shrink-0">{item.subtotal.toFixed(2)} DT</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Shipping */}
                      <div>
                        <p className="text-gray-500 text-xs font-medium uppercase tracking-wide mb-3">Livraison</p>
                        <div className="p-3 bg-white/3 border border-white/5 rounded-xl text-sm space-y-1">
                          <p className="text-white">{order.shippingAddress}</p>
                          {order.shippingCity && <p className="text-gray-400">{order.shippingCity} {order.shippingZip}</p>}
                          {order.shippingCountry && <p className="text-gray-400">{order.shippingCountry}</p>}
                          {order.notes && (
                            <div className="pt-2 mt-2 border-t border-white/5">
                              <p className="text-gray-500 text-xs">Notes: {order.notes}</p>
                            </div>
                          )}
                        </div>
                        <div className="mt-3 flex justify-between font-bold">
                          <span className="text-gray-400 text-sm">Total</span>
                          <span className="text-primary-400">{order.totalAmount.toFixed(2)} DT</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {orders && orders.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 0}
            className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white disabled:opacity-30 transition-all">
            <ChevronLeft size={16} />
          </button>
          <span className="text-gray-400 text-sm">Page {page + 1} / {orders.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= orders.totalPages - 1}
            className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white disabled:opacity-30 transition-all">
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
