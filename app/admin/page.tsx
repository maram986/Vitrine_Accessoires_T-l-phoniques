'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Tag, ShoppingBag, TrendingUp, Clock, CheckCircle, Truck } from 'lucide-react';
import { productApi, categoryApi, orderApi } from '@/lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [prodRes, catRes, ordRes] = await Promise.all([
          productApi.getAll({ page: 0, size: 1 }),
          categoryApi.getAll(),
          orderApi.getAllAdmin({ page: 0, size: 5 }),
        ]);
        const orders = ordRes.data;
        const revenue = orders.content.reduce((sum: number, o: any) => sum + o.totalAmount, 0);
        setStats({
          products: prodRes.data.totalElements,
          categories: catRes.data.length,
          orders: orders.totalElements,
          revenue,
        });
        setRecentOrders(orders.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const statusColors: Record<string, string> = {
    PENDING: 'text-yellow-400 bg-yellow-400/10',
    CONFIRMED: 'text-blue-400 bg-blue-400/10',
    PROCESSING: 'text-purple-400 bg-purple-400/10',
    SHIPPED: 'text-primary-400 bg-primary-400/10',
    DELIVERED: 'text-green-400 bg-green-400/10',
    CANCELLED: 'text-red-400 bg-red-400/10',
  };

  const statusLabels: Record<string, string> = {
    PENDING: 'En attente', CONFIRMED: 'Confirmée', PROCESSING: 'En préparation',
    SHIPPED: 'Expédiée', DELIVERED: 'Livrée', CANCELLED: 'Annulée',
  };

  const statCards = [
    { label: 'Produits actifs', value: stats.products, icon: Package, color: 'from-blue-500/20 to-blue-600/10', link: '/admin/products' },
    { label: 'Catégories', value: stats.categories, icon: Tag, color: 'from-purple-500/20 to-purple-600/10', link: '/admin/categories' },
    { label: 'Total commandes', value: stats.orders, icon: ShoppingBag, color: 'from-primary-500/20 to-orange-600/10', link: '/admin/orders' },
    { label: 'Chiffre d\'affaires', value: `${stats.revenue.toFixed(0)} DT`, icon: TrendingUp, color: 'from-green-500/20 to-green-600/10', link: '/admin/orders' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-gray-500">Vue d'ensemble de votre boutique</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map(({ label, value, icon: Icon, color, link }) => (
          <Link key={label} href={link}
            className="card p-6 hover:border-white/10 transition-all group">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}>
              <Icon size={22} className="text-white" />
            </div>
            <p className="font-display text-2xl font-bold text-white mb-1">
              {loading ? <span className="inline-block w-16 h-7 bg-white/5 rounded animate-pulse" /> : value}
            </p>
            <p className="text-gray-500 text-sm">{label}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {[
          { href: '/admin/products', label: 'Ajouter un produit', icon: Package, color: 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border-blue-500/20' },
          { href: '/admin/categories', label: 'Ajouter une catégorie', icon: Tag, color: 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border-purple-500/20' },
          { href: '/admin/orders', label: 'Gérer les commandes', icon: ShoppingBag, color: 'bg-primary-500/10 hover:bg-primary-500/20 text-primary-400 border-primary-500/20' },
        ].map(({ href, label, icon: Icon, color }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${color}`}>
            <Icon size={20} />
            <span className="font-medium text-sm">{label}</span>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h3 className="font-display font-semibold text-white">Dernières commandes</h3>
          <Link href="/admin/orders" className="text-primary-400 hover:text-primary-300 text-sm transition-colors">
            Voir tout →
          </Link>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Aucune commande pour le moment</div>
        ) : (
          <div className="divide-y divide-white/5">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between p-4 hover:bg-white/2 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center">
                    <ShoppingBag size={16} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Commande #{order.id}</p>
                    <p className="text-gray-600 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${statusColors[order.status] || 'text-gray-400 bg-gray-400/10'}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                  <span className="font-bold text-white text-sm">{order.totalAmount.toFixed(2)} DT</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
