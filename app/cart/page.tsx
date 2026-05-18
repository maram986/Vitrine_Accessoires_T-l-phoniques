'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Package, MapPin } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { orderApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, loading, fetchCart, updateItem, removeItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [shipping, setShipping] = useState({
    shippingAddress: '', shippingCity: '', shippingZip: '', shippingCountry: 'Tunisie', notes: ''
  });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    fetchCart();
  }, [isAuthenticated]);

  const handleUpdateQty = async (itemId: number, qty: number) => {
    try { await updateItem(itemId, qty); }
    catch { toast.error('Erreur mise à jour'); }
  };

  const handleRemove = async (itemId: number) => {
    try { await removeItem(itemId); toast.success('Article retiré'); }
    catch { toast.error('Erreur'); }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipping.shippingAddress || !shipping.shippingCity) { toast.error('Adresse de livraison requise'); return; }
    setPlacing(true);
    try {
      await orderApi.placeOrder(shipping);
      toast.success('Commande passée avec succès ! 🎉');
      await fetchCart();
      router.push('/orders');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la commande');
    } finally {
      setPlacing(false);
    }
  };

  if (!isAuthenticated) return null;

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-10">
        <ShoppingCart size={28} className="text-primary-500" />
        <h1 className="font-display text-4xl font-bold text-white">Mon Panier</h1>
        {cart && cart.itemCount > 0 && (
          <span className="bg-primary-500/20 text-primary-400 text-sm font-semibold px-3 py-1 rounded-full">
            {cart.itemCount} article{cart.itemCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-4">
              <div className="w-24 h-24 bg-white/5 rounded-xl" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-white/5 rounded w-3/4" />
                <div className="h-4 bg-white/5 rounded w-1/2" />
                <div className="h-8 bg-white/5 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : isEmpty ? (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShoppingCart size={40} className="text-gray-600" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Votre panier est vide</h2>
          <p className="text-gray-500 mb-8">Découvrez nos produits et ajoutez vos favoris</p>
          <Link href="/products" className="btn-primary inline-flex items-center gap-2">
            Découvrir nos produits <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {cart.items.map(item => (
              <div key={item.id} className="card p-4 flex gap-4 items-center group">
                <Link href={`/products/${item.productId}`}
                  className="relative w-24 h-24 bg-[#1a1a1a] rounded-xl overflow-hidden shrink-0 hover:opacity-80 transition-opacity">
                  {item.productImageUrl
                    ? <Image src={item.productImageUrl} alt={item.productName} fill className="object-cover" />
                    : <div className="absolute inset-0 flex items-center justify-center"><Package size={32} className="text-gray-700" /></div>}
                </Link>

                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.productId}`}
                    className="font-display font-semibold text-white hover:text-primary-400 transition-colors line-clamp-2 text-sm">
                    {item.productName}
                  </Link>
                  <p className="text-primary-400 font-bold mt-1">{item.unitPrice.toFixed(2)} DT</p>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
                    <button onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all">
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-white text-sm font-bold">{item.quantity}</span>
                    <button onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all">
                      <Plus size={13} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white">{item.subtotal.toFixed(2)} DT</span>
                    <button onClick={() => handleRemove(item.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors p-1">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="card p-6 sticky top-24">
              <h3 className="font-display font-bold text-white text-lg mb-5">Récapitulatif</h3>
              <div className="space-y-3 mb-5">
                {cart.items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-400 line-clamp-1 flex-1 mr-2">{item.productName} × {item.quantity}</span>
                    <span className="text-white shrink-0">{item.subtotal.toFixed(2)} DT</span>
                  </div>
                ))}
                <div className="border-t border-white/5 pt-3 flex justify-between">
                  <span className="text-gray-400">Livraison</span>
                  <span className="text-green-400 text-sm font-medium">Gratuite</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-lg font-bold text-white border-t border-white/5 pt-4 mb-6">
                <span>Total</span>
                <span className="text-primary-400 text-2xl font-display">{cart.total.toFixed(2)} DT</span>
              </div>

              {!checkoutOpen ? (
                <button onClick={() => setCheckoutOpen(true)} className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3.5">
                  Passer la commande <ArrowRight size={18} />
                </button>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={16} className="text-primary-500" />
                    <h4 className="font-display font-semibold text-white text-sm">Adresse de livraison</h4>
                  </div>
                  <input className="input-field text-sm" placeholder="Adresse *" required
                    value={shipping.shippingAddress} onChange={e => setShipping(s => ({ ...s, shippingAddress: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input-field text-sm" placeholder="Ville *" required
                      value={shipping.shippingCity} onChange={e => setShipping(s => ({ ...s, shippingCity: e.target.value }))} />
                    <input className="input-field text-sm" placeholder="Code postal"
                      value={shipping.shippingZip} onChange={e => setShipping(s => ({ ...s, shippingZip: e.target.value }))} />
                  </div>
                  <input className="input-field text-sm" placeholder="Pays"
                    value={shipping.shippingCountry} onChange={e => setShipping(s => ({ ...s, shippingCountry: e.target.value }))} />
                  <textarea className="input-field text-sm resize-none" rows={2} placeholder="Notes (optionnel)"
                    value={shipping.notes} onChange={e => setShipping(s => ({ ...s, notes: e.target.value }))} />
                  <button type="submit" disabled={placing} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
                    {placing
                      ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : 'Confirmer la commande'}
                  </button>
                  <button type="button" onClick={() => setCheckoutOpen(false)} className="w-full text-gray-500 hover:text-gray-300 text-sm py-2">
                    Annuler
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
