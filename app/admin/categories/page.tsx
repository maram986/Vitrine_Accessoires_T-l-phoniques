'use client';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Tag, Save, X } from 'lucide-react';
import { categoryApi } from '@/lib/api';
import { Category } from '@/types';
import toast from 'react-hot-toast';

const emptyForm = { name: '', description: '', imageUrl: '' };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = async () => {
    setLoading(true);
    try { const r = await categoryApi.getAll(); setCategories(r.data); }
    catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setForm({ ...emptyForm }); setEditTarget(null); setModal('create'); };
  const openEdit = (c: Category) => {
    setForm({ name: c.name, description: c.description || '', imageUrl: c.imageUrl || '' });
    setEditTarget(c); setModal('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'create') { await categoryApi.create(form); toast.success('Catégorie créée !'); }
      else if (editTarget) { await categoryApi.update(editTarget.id, form); toast.success('Catégorie mise à jour !'); }
      setModal(null); fetch();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    try { await categoryApi.delete(id); toast.success('Catégorie supprimée'); setDeleteId(null); fetch(); }
    catch (err: any) { toast.error(err?.response?.data?.message || 'Erreur'); }
  };

  const icons = ['📱', '🔋', '🎧', '🛡️', '🚗', '⚡', '🔌', '🎙️', '📡', '💾'];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-1">Catégories</h1>
          <p className="text-gray-500">{categories.length} catégorie(s)</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse space-y-3">
              <div className="h-10 w-10 bg-white/5 rounded-xl" />
              <div className="h-5 bg-white/5 rounded" />
              <div className="h-4 bg-white/5 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-16">
          <Tag size={40} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">Aucune catégorie créée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => (
            <div key={cat.id} className="card p-5 group hover:border-white/10 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center text-2xl">
                  {icons[idx % icons.length]}
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(cat)}
                    className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 flex items-center justify-center transition-all">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setDeleteId(cat.id)}
                    className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="font-display font-semibold text-white mb-1">{cat.name}</h3>
              {cat.description && <p className="text-gray-500 text-sm line-clamp-2">{cat.description}</p>}
              <div className="mt-3 pt-3 border-t border-white/5">
                <span className="text-xs text-gray-600">{cat.productCount} produit(s)</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-sm w-full">
            <h3 className="font-display font-bold text-white text-lg mb-2">Supprimer la catégorie ?</h3>
            <p className="text-gray-400 text-sm mb-6">Les produits liés resteront sans catégorie.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1 border border-white/10">Annuler</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2.5 rounded-xl transition-all">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-white text-xl">
                {modal === 'create' ? 'Nouvelle catégorie' : 'Modifier la catégorie'}
              </h3>
              <button onClick={() => setModal(null)} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Nom *</label>
                <input className="input-field" placeholder="Ex: Coques & Housses" required
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input-field resize-none" rows={3} placeholder="Description de la catégorie..."
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div>
                <label className="label">Image URL (optionnel)</label>
                <input className="input-field" placeholder="https://..."
                  value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} />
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
