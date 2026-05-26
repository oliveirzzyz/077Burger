// src/components/cart/CartDrawer.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingBag, Tag, ChevronRight, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCartStore } from '../../stores/cartStore';
import { cuponsApi } from '../../services/api';

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    items, isOpen, closeCart, removeItem, updateQuantity,
    subtotal, totalItems, cupom, desconto,
    applyCupom, removeCupom, clearCart,
  } = useCartStore();

  const [codigoCupom, setCodigoCupom] = useState('');
  const [loadingCupom, setLoadingCupom] = useState(false);

  const taxaEntrega = 6.0; // será recalculada no checkout
  const total = subtotal - desconto + taxaEntrega;

  const handleValidarCupom = async () => {
    if (!codigoCupom.trim()) return;
    setLoadingCupom(true);
    try {
      const { cupom: cupomData, desconto: valorDesconto } = await cuponsApi.validar(codigoCupom, subtotal);
      applyCupom(cupomData, valorDesconto);
      toast.success(`Cupom "${cupomData.codigo}" aplicado! -R$ ${valorDesconto.toFixed(2)}`);
      setCodigoCupom('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Cupom inválido');
    } finally {
      setLoadingCupom(false);
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    closeCart();
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: isOpen ? 0 : '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed top-0 right-0 h-full w-full max-w-md z-50 bg-brand-dark border-l border-brand-border flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-brand-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-red rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg">Seu Carrinho</h2>
              <p className="text-xs text-brand-text-muted">{totalItems} {totalItems === 1 ? 'item' : 'itens'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={() => { clearCart(); toast.success('Carrinho limpo'); }}
                className="text-brand-text-muted hover:text-brand-red text-xs transition-colors"
              >
                Limpar
              </button>
            )}
            <button onClick={closeCart} className="w-9 h-9 bg-brand-card rounded-xl flex items-center justify-center hover:bg-brand-muted transition-colors">
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Itens */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="text-7xl mb-4 animate-bounce-soft">🍔</div>
              <h3 className="text-white font-bold text-xl mb-2">Carrinho vazio</h3>
              <p className="text-brand-text-muted text-sm mb-6">Adicione seus lanches favoritos!</p>
              <button onClick={closeCart} className="btn-primary">Ver Cardápio</button>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    className="bg-brand-card rounded-2xl p-4 border border-brand-border"
                  >
                    <div className="flex gap-3">
                      {item.imagem && (
                        <img
                          src={item.imagem}
                          alt={item.nome}
                          className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-white font-semibold text-sm leading-tight">{item.nome}</h4>
                          <button
                            onClick={() => removeItem(item.key)}
                            className="text-brand-text-muted hover:text-brand-red transition-colors flex-shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Adicionais */}
                        {item.adicionais?.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {item.adicionais.map((ad) => (
                              <p key={ad.adicionalId} className="text-brand-text-muted text-xs">
                                + {ad.nome}
                              </p>
                            ))}
                          </div>
                        )}

                        {/* Observações */}
                        {item.observacoes && (
                          <p className="text-brand-text-muted text-xs mt-1 italic">"{item.observacoes}"</p>
                        )}

                        {/* Controles */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2 bg-brand-dark rounded-lg border border-brand-border">
                            <button
                              onClick={() => updateQuantity(item.key, item.quantidade - 1)}
                              className="w-7 h-7 flex items-center justify-center text-white hover:text-brand-red"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-white text-sm font-bold w-4 text-center">{item.quantidade}</span>
                            <button
                              onClick={() => updateQuantity(item.key, item.quantidade + 1)}
                              className="w-7 h-7 flex items-center justify-center text-white hover:text-brand-red"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-brand-red font-bold text-sm">
                            {item.subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-brand-border p-5 space-y-4 flex-shrink-0 bg-brand-dark">
            {/* Cupom */}
            {cupom ? (
              <div className="flex items-center justify-between bg-green-900/20 border border-green-800 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 text-sm font-semibold">{cupom.codigo}</span>
                  <span className="text-green-400 text-sm">-{desconto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
                <button onClick={removeCupom} className="text-brand-text-muted hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  className="input text-sm py-2.5 flex-1"
                  placeholder="Código do cupom"
                  value={codigoCupom}
                  onChange={(e) => setCodigoCupom(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleValidarCupom()}
                />
                <button
                  onClick={handleValidarCupom}
                  disabled={loadingCupom || !codigoCupom}
                  className="btn-secondary text-sm px-4 py-2.5 disabled:opacity-50"
                >
                  {loadingCupom ? '...' : 'Aplicar'}
                </button>
              </div>
            )}

            {/* Resumo de valores */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-brand-text-muted">
                <span>Subtotal</span>
                <span className="text-white">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
              </div>
              {desconto > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Desconto</span>
                  <span>-{desconto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
              )}
              <div className="flex justify-between text-brand-text-muted">
                <span>Taxa de entrega</span>
                <span className="text-white">calculado no checkout</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base border-t border-brand-border pt-2">
                <span>Subtotal</span>
                <span className="text-brand-red">{(subtotal - desconto).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
              </div>
            </div>

            {/* Botão checkout */}
            <button onClick={handleCheckout} className="btn-primary w-full flex items-center justify-between text-base">
              <span>Finalizar Pedido</span>
              <div className="flex items-center gap-2">
                <span>{(subtotal - desconto).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        )}
      </motion.div>
    </>
  );
}
