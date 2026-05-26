// src/stores/cartStore.js
// Store do carrinho com Zustand

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      cupom: null,
      desconto: 0,

      // Abrir/fechar carrinho
      openCart:  () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      // Adicionar item
      addItem: (produto, quantidade = 1, adicionais = [], observacoes = '') => {
        const { items } = get();

        // Verificar se já existe item idêntico
        const itemKey = `${produto.id}-${JSON.stringify(adicionais)}-${observacoes}`;
        const existingIndex = items.findIndex((i) => i.key === itemKey);

        if (existingIndex >= 0) {
          const updated = [...items];
          updated[existingIndex].quantidade += quantidade;
          updated[existingIndex].subtotal = calcSubtotal(updated[existingIndex]);
          set({ items: updated });
        } else {
          const precoUnit = produto.precoPromocional || produto.preco;
          const totalAdicionais = adicionais.reduce((acc, ad) => acc + ad.preco * (ad.quantidade || 1), 0);

          const item = {
            key: itemKey,
            produtoId: produto.id,
            nome: produto.nome,
            imagem: produto.imagem,
            preco: precoUnit,
            adicionais,
            observacoes,
            quantidade,
            subtotal: (precoUnit + totalAdicionais) * quantidade,
          };

          set({ items: [...items, item] });
        }
        set({ isOpen: true }); // Abrir carrinho ao adicionar
      },

      // Remover item
      removeItem: (key) => {
        set((s) => ({ items: s.items.filter((i) => i.key !== key) }));
      },

      // Alterar quantidade
      updateQuantity: (key, quantidade) => {
        if (quantidade <= 0) {
          get().removeItem(key);
          return;
        }
        set((s) => ({
          items: s.items.map((i) =>
            i.key === key
              ? { ...i, quantidade, subtotal: calcSubtotal({ ...i, quantidade }) }
              : i
          ),
        }));
      },

      // Aplicar cupom
      applyCupom: (cupom, desconto) => set({ cupom, desconto }),
      removeCupom: () => set({ cupom: null, desconto: 0 }),

      // Limpar carrinho
      clearCart: () => set({ items: [], cupom: null, desconto: 0 }),

      // Getters computados
      get totalItems() {
        return get().items.reduce((acc, i) => acc + i.quantidade, 0);
      },
      get subtotal() {
        return get().items.reduce((acc, i) => acc + i.subtotal, 0);
      },
      get isEmpty() {
        return get().items.length === 0;
      },
    }),
    {
      name: 'burgerhouse-cart',
      partialize: (state) => ({ items: state.items, cupom: state.cupom, desconto: state.desconto }),
    }
  )
);

function calcSubtotal(item) {
  const totalAdicionais = item.adicionais.reduce((acc, ad) => acc + ad.preco * (ad.quantidade || 1), 0);
  return (item.preco + totalAdicionais) * item.quantidade;
}
