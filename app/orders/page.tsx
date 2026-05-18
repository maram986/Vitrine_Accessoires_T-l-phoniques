'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Package, ChevronDown, ChevronUp, Clock, Truck, CheckCircle, XCircle, Loader } from 'lucide-react';
import { orderApi } from '@/lib/api';
import { Order } from '@/types';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  PENDING:    { label: 'En attente',   color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20', icon: Clock },
  CONFIRMED:  { label: 'Confirmée',    color: 'text-blue-400 bg-blue-400/10 border-blue-400/20',       icon: CheckCircle },
  PROCESSING: { label: 'En préparation', color: 'text-purple-400 bg-purple-400/10 border-purple-400/20', icon: Loader },
  SHIPPED:    { label: 'Expédiée',     color: 'text-primary-400 bg-primary-400/10 border-primary-400/20', icon: Truck },
  DELIVERED:  { label: 'Livrée',       color: 'text-green-400 bg-green-400/10 border-green-400/20',   icon: CheckCircle },
  CANCELLED:  { label: 'Annulée',      color: 'text-red-400 bg-red-400/10 border-red-400/20',         icon: XCircle },
};

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    orderApi.getMyOrders()
      .then(r => setOrders(r.data))
      .catch(() => toast.error('Impossible de charger les commandes'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div className="pt-24 pb-20 max-w-4xl mx-auto px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-10">
        <Package size={28} className="text-primary-500" />
        <h1 className="font-display text-4xl font-bold text-white">Mes Commandes</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse space-y-3">
              <div className="h-5 bg-white/5 rounded w-1/3" />
              <div className="h-4 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Package size={40} className="text-gray-600" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Aucune commande</h2>
          <p className="text-gray-500 mb-8">Vous n'avez pas encore passé de commande</p>
          <Link href="/products" className="btn-primary inline-flex items-center gap-2">Découvrir nos produits</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const st = statusConfig[order.status] || statusConfig.PENDING;
            const Icon = st.icon;
            const isOpen = expanded === order.id;

            return (
              <div key={order.id} className="card overflow-hidden">
                {/* Header */}
                <button onClick={() => setExpanded(isOpen ? null : order.id)}
                  className="w-full p-5 flex items-center justify-between hover:bg-white/2 transition-colors text-left">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                      <Package size={18} className="text-gray-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-semibold text-white">Commande #{order.id}</span>
                        <span className={`badge border ${st.color} gap-1`}>
                          <Icon size={11} />
                          {st.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-gray-500 text-sm">
                          {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span className="text-primary-400 font-bold text-sm">{order.totalAmount.toFixed(2)} DT</span>
                      </div>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
                </button>

                {/* Expanded */}
                {isOpen && (
                  <div className="border-t border-white/5 p-5 space-y-5">
                    {/* Items */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-400">Articles commandés</h4>
                      {order.items?.map(item => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="relative w-14 h-14 bg-[#1a1a1a] rounded-xl overflow-hidden shrink-0">
                            {item.productImageUrl
                              ? <Image src={item.productImageUrl} alt={item.productName} fill className="object-cover" />
                              : <div className="absolute inset-0 flex items-center justify-center"><Package size={20} className="text-gray-700" /></div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium line-clamp-1">{item.productName}</p>
                            <p className="text-gray-500 text-xs">Qté: {item.quantity} × {item.unitPrice.toFixed(2)} DT</p>
                          </div>
                          <span className="text-white font-bold text-sm shrink-0">{item.subtotal.toFixed(2)} DT</span>
                        </div>
                      ))}
                    </div>

                    {/* Shipping & Total */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-white/3 border border-white/5 rounded-xl">
                        <p className="text-gray-500 text-xs font-medium mb-2 uppercase tracking-wide">Adresse de livraison</p>
                        <p className="text-white text-sm">{order.shippingAddress}</p>
                        {order.shippingCity && <p className="text-gray-400 text-sm">{order.shippingCity} {order.shippingZip}</p>}
                        {order.shippingCountry && <p className="text-gray-400 text-sm">{order.shippingCountry}</p>}
                      </div>
                      <div className="p-4 bg-white/3 border border-white/5 rounded-xl">
                        <p className="text-gray-500 text-xs font-medium mb-2 uppercase tracking-wide">Récapitulatif</p>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-400">Sous-total</span>
                          <span className="text-white">{order.totalAmount.toFixed(2)} DT</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Livraison</span>
                          <span className="text-green-400">Gratuite</span>
                        </div>
                        <div className="flex justify-between font-bold mt-3 pt-3 border-t border-white/5">
                          <span className="text-white">Total</span>
                          <span className="text-primary-400 text-lg">{order.totalAmount.toFixed(2)} DT</span>
                        </div>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="p-3 bg-white/3 border border-white/5 rounded-xl">
                        <p className="text-gray-500 text-xs font-medium mb-1">Notes</p>
                        <p className="text-gray-300 text-sm">{order.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
