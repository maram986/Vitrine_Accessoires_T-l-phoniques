'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Zap, Shield, Truck, Star, ChevronRight } from 'lucide-react';
import { productApi, categoryApi } from '@/lib/api';
import { Product, Category } from '@/types';
import ProductCard from '@/components/product/ProductCard';

export default function HomePage() {
  const [latestProducts, setLatestProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productApi.getLatest(),
          categoryApi.getAll(),
        ]);
        setLatestProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="pt-16">
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-orange-600/8 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIwLjIiIG9wYWNpdHk9IjAuMDUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-2 text-sm text-primary-400">
                <Zap size={14} className="fill-primary-400" />
                Livraison express disponible
              </div>

              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight">
                Accessoires
                <span className="block text-gradient">Téléphoniques</span>
                <span className="block text-white">Premium</span>
              </h1>

              <p className="text-gray-400 text-lg max-w-lg leading-relaxed">
                Découvrez notre sélection exclusive d'accessoires de haute qualité pour iPhone, Samsung, Xiaomi et bien plus. Coques, chargeurs, écouteurs — tout ce dont vous avez besoin.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/products" className="btn-primary flex items-center justify-center gap-2 group text-base">
                  Explorer les produits
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/auth/register" className="btn-outline flex items-center justify-center gap-2 text-base">
                  Créer un compte
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 pt-4">
                {[['500+', 'Produits'], ['10K+', 'Clients'], ['4.9★', 'Note']].map(([num, label]) => (
                  <div key={label}>
                    <p className="font-display font-bold text-2xl text-white">{num}</p>
                    <p className="text-gray-500 text-sm">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative hidden lg:block animate-fade-in animate-delay-200">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-orange-600/10 rounded-3xl" />
                <div className="absolute inset-4 bg-[#111] rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center">
                  <Image
                    src="https://images.unsplash.com/photo-1601593346740-925612772716?w=600"
                    alt="Accessoires téléphoniques"
                    fill
                    className="object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
                </div>
                {/* Floating cards */}
                <div className="absolute -bottom-4 -left-4 glass rounded-2xl p-4 animate-slide-up">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
                      <Truck size={18} className="text-primary-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">Livraison rapide</p>
                      <p className="text-gray-500 text-xs">En 24-48h</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 glass rounded-2xl p-4 animate-slide-up animate-delay-200">
                  <div className="flex items-center gap-2">
                    {[1,2,3,4,5].map(i => <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />)}
                  </div>
                  <p className="text-white text-sm font-semibold mt-1">4.9/5 étoiles</p>
                  <p className="text-gray-500 text-xs">+2000 avis</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Truck, title: 'Livraison Rapide', desc: 'Partout en Tunisie en 24-48h', color: 'from-blue-500/20 to-blue-600/10' },
              { icon: Shield, title: 'Garantie Qualité', desc: 'Tous nos produits sont certifiés et garantis', color: 'from-green-500/20 to-green-600/10' },
              { icon: Zap, title: 'Support 7j/7', desc: 'Notre équipe est disponible pour vous aider', color: 'from-primary-500/20 to-orange-600/10' },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="glass rounded-2xl p-6 flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-white mb-1">{title}</h3>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      {categories.length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-primary-500 text-sm font-medium mb-1">Parcourir par</p>
              <h2 className="section-title">Catégories</h2>
            </div>
            <Link href="/products" className="flex items-center gap-1 text-gray-400 hover:text-primary-400 text-sm transition-colors">
              Tout voir <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat.id} href={`/products?category=${cat.id}`}
                className="glass rounded-2xl p-5 text-center hover:border-primary-500/30 hover:bg-primary-500/5 transition-all duration-300 group">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:bg-primary-500/20 transition-colors">
                  <span className="text-primary-400 text-lg">📱</span>
                </div>
                <p className="font-medium text-white text-xs leading-tight">{cat.name}</p>
                <p className="text-gray-600 text-xs mt-1">{cat.productCount} articles</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── NEW PRODUCTS ── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-primary-500 text-sm font-medium mb-1">Récemment ajoutés</p>
            <h2 className="section-title">Nouveautés</h2>
          </div>
          <Link href="/products" className="flex items-center gap-1 text-gray-400 hover:text-primary-400 text-sm transition-colors">
            Voir tout <ChevronRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-square bg-white/5" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                  <div className="h-4 bg-white/5 rounded" />
                  <div className="h-3 bg-white/5 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── CTA ── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative bg-gradient-to-br from-primary-500/20 via-primary-500/10 to-transparent border border-primary-500/20 rounded-3xl p-12 text-center overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
              Prêt à trouver l'accessoire parfait ?
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Rejoignez des milliers de clients satisfaits et profitez d'une expérience shopping unique.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" className="btn-primary flex items-center justify-center gap-2">
                Découvrir la boutique <ArrowRight size={18} />
              </Link>
              <Link href="/auth/register" className="btn-outline flex items-center justify-center gap-2">
                Créer un compte gratuit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
