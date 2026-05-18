'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Star, Package } from 'lucide-react';
import { Product } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useState } from 'react';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter au panier');
      router.push('/auth/login');
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast.success('Ajouté au panier !');
    } catch {
      toast.error('Erreur lors de l\'ajout');
    } finally {
      setAdding(false);
    }
  };

  const isOutOfStock = product.stock === 0;

  return (
    <Link href={`/products/${product.id}`} className="product-card group block">
      {/* Image */}
      <div className="relative aspect-square bg-[#1a1a1a] overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-700">
            <Package size={48} />
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-semibold px-3 py-1 rounded-full">
              Rupture de stock
            </span>
          </div>
        )}
        {product.brand && (
          <div className="absolute top-3 left-3">
            <span className="bg-black/70 backdrop-blur-sm text-gray-300 text-xs px-2.5 py-1 rounded-full">
              {product.brand}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {product.categoryName && (
          <p className="text-primary-500 text-xs font-medium mb-1">{product.categoryName}</p>
        )}
        <h3 className="font-display font-semibold text-white text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
          {product.name}
        </h3>

        <div className="flex items-center gap-1 mb-3">
          {[1,2,3,4,5].map(i => (
            <Star key={i} size={11} className={i <= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-700'} />
          ))}
          <span className="text-gray-600 text-xs ml-1">(4.0)</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-lg text-white">
            {product.price.toFixed(2)} <span className="text-sm text-gray-500">DT</span>
          </span>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
            className="w-9 h-9 rounded-xl bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {adding ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ShoppingCart size={16} />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
