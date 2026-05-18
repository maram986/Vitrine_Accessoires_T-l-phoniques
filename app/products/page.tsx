'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { productApi, categoryApi } from '@/lib/api';
import { Product, Category, Page } from '@/types';
import ProductCard from '@/components/product/ProductCard';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Page<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const categoryId = searchParams.get('category');
  const page = parseInt(searchParams.get('page') || '0');
  const sort = searchParams.get('sort') || 'id-asc';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, direction] = sort.split('-');
      let res;
      if (search) {
        res = await productApi.search(search, { page, size: 12 });
      } else if (categoryId) {
        res = await productApi.getByCategory(parseInt(categoryId), { page, size: 12 });
      } else {
        res = await productApi.getAll({ page, size: 12, sortBy, direction });
      }
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, categoryId, sort, search]);

  useEffect(() => {
    categoryApi.getAll().then(r => setCategories(r.data)).catch(console.error);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    params.delete('page');
    router.push(`/products?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setParam('page', null);
  };

  const clearSearch = () => {
    setSearch('');
    setSearchInput('');
  };

  const sortOptions = [
    { value: 'id-asc', label: 'Plus récents' },
    { value: 'price-asc', label: 'Prix croissant' },
    { value: 'price-desc', label: 'Prix décroissant' },
    { value: 'name-asc', label: 'A → Z' },
  ];

  const activeCat = categories.find(c => c.id === parseInt(categoryId || ''));

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="mb-10">
        <p className="text-primary-500 text-sm font-medium mb-1">Notre boutique</p>
        <h1 className="font-display text-4xl font-bold text-white mb-2">
          {activeCat ? activeCat.name : search ? `Résultats pour "${search}"` : 'Tous les produits'}
        </h1>
        {products && (
          <p className="text-gray-500">{products.totalElements} produit{products.totalElements !== 1 ? 's' : ''} trouvé{products.totalElements !== 1 ? 's' : ''}</p>
        )}
      </div>

      {/* Filters bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 relative flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              className="input-field pl-11 pr-10"
              placeholder="Rechercher un produit, marque..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <X size={16} />
              </button>
            )}
          </div>
          <button type="submit" className="btn-primary px-5 py-3 flex items-center gap-2">
            <Search size={16} />
          </button>
        </form>

        {/* Sort */}
        <select
          className="input-field w-auto min-w-[200px]"
          value={sort}
          onChange={e => setParam('sort', e.target.value)}
        >
          {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Categories */}
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="card p-4 sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal size={16} className="text-primary-500" />
              <h3 className="font-display font-semibold text-white text-sm">Catégories</h3>
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setParam('category', null)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${!categoryId ? 'bg-primary-500/10 text-primary-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Tous les produits
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setParam('category', cat.id.toString())}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all flex items-center justify-between ${categoryId === cat.id.toString() ? 'bg-primary-500/10 text-primary-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  <span>{cat.name}</span>
                  <span className="text-xs text-gray-600">{cat.productCount}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {/* Mobile categories */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 lg:hidden">
            <button onClick={() => setParam('category', null)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm border transition-all ${!categoryId ? 'bg-primary-500 border-primary-500 text-white' : 'border-white/10 text-gray-400 hover:border-white/20'}`}>
              Tous
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setParam('category', cat.id.toString())}
                className={`shrink-0 px-4 py-2 rounded-full text-sm border transition-all ${categoryId === cat.id.toString() ? 'bg-primary-500 border-primary-500 text-white' : 'border-white/10 text-gray-400 hover:border-white/20'}`}>
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-white/5" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-white/5 rounded w-1/2" />
                    <div className="h-4 bg-white/5 rounded" />
                    <div className="h-8 bg-white/5 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products?.content.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-6xl mb-4">🔍</p>
              <p className="text-gray-400 text-lg font-medium mb-2">Aucun produit trouvé</p>
              <p className="text-gray-600 text-sm mb-6">Essayez d'autres mots-clés ou parcourez toutes les catégories</p>
              <button onClick={clearSearch} className="btn-outline">Voir tous les produits</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {products?.content.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {products && products.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setParam('page', (page - 1).toString())}
                disabled={page === 0}
                className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all"
              >
                <ChevronLeft size={18} />
              </button>

              {[...Array(products.totalPages)].map((_, i) => (
                <button key={i}
                  onClick={() => setParam('page', i.toString())}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${i === page ? 'bg-primary-500 text-white' : 'border border-white/10 text-gray-400 hover:text-white hover:border-white/30'}`}>
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setParam('page', (page + 1).toString())}
                disabled={page >= products.totalPages - 1}
                className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/30 disabled:opacity-30 transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
