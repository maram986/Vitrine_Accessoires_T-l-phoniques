'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, ArrowLeft, Package, Tag, Star, Plus, Minus, Shield, Truck, RotateCcw } from 'lucide-react';
import { productApi } from '@/lib/api';
import { Product } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    productApi.getById(parseInt(id as string))
      .then(r => setProduct(r.data))
      .catch(() => toast.error('Produit introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Connectez-vous pour ajouter au panier'); router.push('/auth/login'); return; }
    setAdding(true);
    try {
      await addItem(product!.id, qty);
      toast.success(`${qty} article(s) ajouté(s) au panier !`);
    } catch {
      toast.error('Erreur lors de l\'ajout');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 animate-pulse">
      <div className="h-6 w-40 bg-white/5 rounded mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square bg-white/5 rounded-2xl" />
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-6 bg-white/5 rounded" />)}
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="pt-24 text-center py-24">
      <p className="text-gray-400 text-xl">Produit introuvable</p>
      <Link href="/products" className="btn-primary mt-4 inline-flex">Retour aux produits</Link>
    </div>
  );

  const isOutOfStock = product.stock === 0;

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link href="/" className="hover:text-primary-400 transition-colors">Accueil</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary-400 transition-colors">Produits</Link>
        {product.categoryName && <>
          <span>/</span>
          <Link href={`/products?category=${product.categoryId}`} className="hover:text-primary-400 transition-colors">{product.categoryName}</Link>
        </>}
        <span>/</span>
        <span className="text-white line-clamp-1">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="relative aspect-square bg-[#111] rounded-3xl overflow-hidden border border-white/5">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-700">
              <Package size={80} />
            </div>
          )}
          {isOutOfStock && (
            <div className="absolute top-4 left-4">
              <span className="bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-semibold px-3 py-1 rounded-full">
                Rupture de stock
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          {product.categoryName && (
            <div className="flex items-center gap-2">
              <Tag size={14} className="text-primary-500" />
              <span className="text-primary-400 text-sm font-medium">{product.categoryName}</span>
            </div>
          )}

          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-white leading-tight mb-2">{product.name}</h1>
            {product.brand && <p className="text-gray-400 text-sm">par <span className="text-white font-medium">{product.brand}</span></p>}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(i => <Star key={i} size={16} className={i <= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-700'} />)}
            </div>
            <span className="text-gray-400 text-sm">4.0/5 (128 avis)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-white">{product.price.toFixed(2)}</span>
            <span className="text-xl text-gray-400 font-medium">DT</span>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-gray-400 leading-relaxed">{product.description}</p>
          )}

          {/* Compatible models */}
          {product.compatibleModels && (
            <div className="p-4 bg-white/3 border border-white/5 rounded-xl">
              <p className="text-gray-500 text-sm font-medium mb-1">Compatibilité</p>
              <p className="text-gray-300 text-sm">{product.compatibleModels}</p>
            </div>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.stock > 10 ? 'bg-green-400' : product.stock > 0 ? 'bg-yellow-400' : 'bg-red-400'}`} />
            <span className={`text-sm font-medium ${product.stock > 10 ? 'text-green-400' : product.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
              {product.stock > 10 ? 'En stock' : product.stock > 0 ? `Plus que ${product.stock} en stock` : 'Rupture de stock'}
            </span>
          </div>

          {/* Quantity + Add to cart */}
          {!isOutOfStock && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all">
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-display font-bold text-white text-lg">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all">
                  <Plus size={16} />
                </button>
              </div>

              <button onClick={handleAddToCart} disabled={adding}
                className="btn-primary flex-1 flex items-center justify-center gap-3 text-base py-3.5">
                {adding
                  ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><ShoppingCart size={20} /> Ajouter au panier</>}
              </button>
            </div>
          )}

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Truck, label: 'Livraison rapide' },
              { icon: Shield, label: 'Garantie qualité' },
              { icon: RotateCcw, label: 'Retour 14j' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 p-3 bg-white/3 border border-white/5 rounded-xl text-center">
                <Icon size={20} className="text-primary-500" />
                <span className="text-gray-400 text-xs leading-tight">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <Link href="/products" className="flex items-center gap-2 text-gray-400 hover:text-primary-400 transition-colors text-sm w-fit">
          <ArrowLeft size={16} /> Retour aux produits
        </Link>
      </div>
    </div>
  );
}
