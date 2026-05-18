// store/cartStore.ts
import { create } from 'zustand';
import { Cart } from '@/types';
import { cartApi } from '@/lib/api';

interface CartState {
  cart: Cart | null;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  reset: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  loading: false,

  fetchCart: async () => {
    set({ loading: true });
    try {
      const res = await cartApi.getCart();
      set({ cart: res.data });
    } catch {
      set({ cart: null });
    } finally {
      set({ loading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    const res = await cartApi.addItem({ productId, quantity });
    set({ cart: res.data });
  },

  updateItem: async (itemId, quantity) => {
    const res = await cartApi.updateItem(itemId, { quantity });
    set({ cart: res.data });
  },

  removeItem: async (itemId) => {
    const res = await cartApi.removeItem(itemId);
    set({ cart: res.data });
  },

  clearCart: async () => {
    await cartApi.clearCart();
    set({ cart: null });
  },

  reset: () => set({ cart: null }),
}));
