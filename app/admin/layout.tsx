'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, Tag, ShoppingBag, Smartphone, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/products', icon: Package, label: 'Produits' },
  { href: '/admin/categories', icon: Tag, label: 'Catégories' },
  { href: '/admin/orders', icon: ShoppingBag, label: 'Commandes' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/auth/login');
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role !== 'ADMIN') return null;

  return (
    <div className="pt-16 min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-white/5 bg-[#0d0d0d] sticky top-16 h-[calc(100vh-4rem)] flex flex-col">
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Smartphone size={15} className="text-purple-400" />
            </div>
            <div>
              <p className="text-white text-sm font-display font-semibold">Admin Panel</p>
              <p className="text-gray-600 text-xs">PhoneZone</p>
            </div>
          </div>
        </div>

        <nav className="p-3 flex-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all ${active ? 'bg-purple-500/10 text-purple-400' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          <Link href="/" className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-gray-600 hover:text-gray-400 text-sm transition-colors">
            <ArrowLeft size={15} /> Retour à la boutique
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
