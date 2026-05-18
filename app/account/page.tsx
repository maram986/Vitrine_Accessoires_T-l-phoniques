'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, MapPin, Shield, Package, ShoppingCart, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

export default function AccountPage() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { reset } = useCartStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated]);

  if (!isAuthenticated || !user) return null;

  const handleLogout = () => {
    logout();
    reset();
    toast.success('Déconnexion réussie');
    router.push('/');
  };

  const quickLinks = [
    { href: '/orders', icon: Package, label: 'Mes Commandes', desc: 'Suivre vos commandes' },
    { href: '/cart', icon: ShoppingCart, label: 'Mon Panier', desc: 'Voir votre panier' },
    ...(user.role === 'ADMIN' ? [{ href: '/admin', icon: Shield, label: 'Dashboard Admin', desc: 'Gérer la boutique' }] : []),
  ];

  return (
    <div className="pt-24 pb-20 max-w-4xl mx-auto px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-10">
        <User size={28} className="text-primary-500" />
        <h1 className="font-display text-4xl font-bold text-white">Mon Compte</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-1">
          <div className="card p-6 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="font-display font-bold text-2xl text-white">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl text-white mb-1">{user.firstName} {user.lastName}</h2>
            <span className={`badge ${user.role === 'ADMIN' ? 'bg-purple-400/10 text-purple-400 border border-purple-400/20' : 'bg-primary-400/10 text-primary-400 border border-primary-400/20'}`}>
              {user.role === 'ADMIN' ? '🛡️ Administrateur' : '👤 Client'}
            </span>
            <div className="space-y-3 mt-6 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Mail size={14} className="text-primary-500 shrink-0" />
                <span className="text-gray-300 truncate">{user.email}</span>
              </div>
            </div>
            <button onClick={handleLogout}
              className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all text-sm">
              <LogOut size={15} /> Se déconnecter
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-white text-lg mb-4">Accès rapide</h3>
          {quickLinks.map(({ href, icon: Icon, label, desc }) => (
            <Link key={href} href={href}
              className="card p-5 flex items-center gap-4 hover:border-primary-500/30 hover:bg-primary-500/3 transition-all group">
              <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center group-hover:bg-primary-500/20 transition-colors shrink-0">
                <Icon size={22} className="text-primary-400" />
              </div>
              <div>
                <p className="font-display font-semibold text-white group-hover:text-primary-400 transition-colors">{label}</p>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
              <div className="ml-auto text-gray-600 group-hover:text-primary-400 transition-colors">→</div>
            </Link>
          ))}

          {/* Account info card */}
          <div className="card p-6">
            <h4 className="font-display font-semibold text-white mb-4">Informations du compte</h4>
            <div className="space-y-3">
              {[
                { icon: User, label: 'Nom complet', value: `${user.firstName} ${user.lastName}` },
                { icon: Mail, label: 'Email', value: user.email },
                { icon: Shield, label: 'Rôle', value: user.role === 'ADMIN' ? 'Administrateur' : 'Client' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <Icon size={15} className="text-gray-500 shrink-0" />
                  <span className="text-gray-500 text-sm w-28">{label}</span>
                  <span className="text-white text-sm">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
