'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Trash2, Search, X, Package, Save, ChevronLeft, ChevronRight } from 'lucide-react';
import { productApi, categoryApi } from '@/lib/api';
import { Product, Category } from '@/types';
import toast from 'react-hot-toast';

const emptyForm = { name: '', description: '', price: '', stock: '', imageUrl: '', brand: '', compatibleModels: '', categoryId: '', active: true };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = search
        ? await productApi.search(search, { page, size: 12 })
        : await productApi.getAll({ page, size: 12 });
      setProducts(res.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    categoryApi.getAll().then(r => setCategories(r.data)).catch(console.error);
  }, []);

  useEffect(() => { fetchProducts(); }, [page, search]);

  const openCreate = () => { setForm({ ...emptyForm }); setEditTarget(null); setModal('create'); };
  const openEdit = (p: Product) => {
    setForm({
      name: p.name, description: p.description || '', price: String(p.price),
      stock: String(p.stock), imageUrl: p.imageUrl || '', brand: p.brand || '',
      compatibleModels: p.compatibleModels || '', categoryId: String(p.categoryId || ''),
      active: p.active,
    });
    setEditTarget(p);
    setModal('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form, price: parseFloat(form.price), stock: parseInt(form.stock),
      categoryId: form.categoryId ? parseInt(form.categoryId) : null,
    };
    try {
      if (modal === 'create') {
        await productApi.create(payload);
        toast.success('Produit créé !');
      } else if (editTarget) {
        await productApi.update(editTarget.id, payload);
        toast.success('Produit mis à jour !');
      }
      setModal(null);
      fetchProducts();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    try {
      await productApi.delete(id);
      toast.success('Produit supprimé');
      setDeleteId(null);
      fetchProducts();
    } catch { toast.error('Erreur suppression'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Produits</h1>
          <p className="text-gray-500">{products?.totalElements || 0} produit(s) au total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input className="input-field pl-10 pr-10 text-sm" placeholder="Rechercher..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"><X size={14} /></button>}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-white/5 bg-white/2">
              <tr>
                {['Produit', 'Catégorie', 'Prix', 'Stock', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-white/5 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : products?.content.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-gray-500">Aucun produit</td></tr>
              ) : (
                products?.content.map((p: Product) => (
                  <tr key={p.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 bg-[#1a1a1a] rounded-xl overflow-hidden shrink-0">
                          {p.imageUrl
                            ? <Image src={p.imageUrl} alt={p.name} fill className="object-cover" />
                            : <Package size={16} className="absolute inset-0 m-auto text-gray-700" />}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium line-clamp-1 max-w-[180px]">{p.name}</p>
                          {p.brand && <p className="text-gray-600 text-xs">{p.brand}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-sm">{p.categoryName || '—'}</td>
                    <td className="px-5 py-4 text-primary-400 font-bold text-sm">{p.price.toFixed(2)} DT</td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-medium ${p.stock > 10 ? 'text-green-400' : p.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${p.active ? 'bg-green-400/10 text-green-400 border border-green-400/20' : 'bg-red-400/10 text-red-400 border border-red-400/20'}`}>
                        {p.active ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)}
                          className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 flex items-center justify-center transition-all">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteId(p.id)}
                          className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {products && products.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 0}
            className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white disabled:opacity-30 transition-all">
            <ChevronLeft size={16} />
          </button>
          <span className="text-gray-400 text-sm">Page {page + 1} / {products.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= products.totalPages - 1}
            className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-gray-400 hover:text-white disabled:opacity-30 transition-all">
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-sm w-full">
            <h3 className="font-display font-bold text-white text-lg mb-2">Supprimer le produit ?</h3>
            <p className="text-gray-400 text-sm mb-6">Cette action est irréversible (désactivation).</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1 border border-white/10">Annuler</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-all">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="card p-6 w-full max-w-lg my-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-white text-xl">
                {modal === 'create' ? 'Ajouter un produit' : 'Modifier le produit'}
              </h3>
              <button onClick={() => setModal(null)} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Nom *</label>
                  <input className="input-field" placeholder="Nom du produit" required
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Prix (DT) *</label>
                  <input className="input-field" type="number" step="0.01" min="0" placeholder="0.00" required
                    value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Stock *</label>
                  <input className="input-field" type="number" min="0" placeholder="0" required
                    value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Marque</label>
                  <input className="input-field" placeholder="Ex: Apple, Samsung..."
                    value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Catégorie</label>
                  <select className="input-field" value={form.categoryId}
                    onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
                    <option value="">Aucune</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="label">URL de l'image</label>
                  <input className="input-field" placeholder="https://..."
                    value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="label">Modèles compatibles</label>
                  <input className="input-field" placeholder="iPhone 15, Samsung S24..."
                    value={form.compatibleModels} onChange={e => setForm(f => ({ ...f, compatibleModels: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="label">Description</label>
                  <textarea className="input-field resize-none" rows={3} placeholder="Description du produit..."
                    value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="active" checked={form.active}
                    onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                    className="w-4 h-4 accent-primary-500" />
                  <label htmlFor="active" className="text-gray-400 text-sm cursor-pointer">Produit actif (visible en boutique)</label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1 border border-white/10">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><Save size={16} /> {modal === 'create' ? 'Créer' : 'Enregistrer'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
