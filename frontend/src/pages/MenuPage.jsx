// src/pages/MenuPage.jsx
// Cardápio melhorado com:
// - Indicador aberto/fechado em tempo real
// - Busca aprimorada
// - Banner de status da loja
// - Destaques visuais melhores
// - Carrinho + Modal mantidos

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Clock, Flame, X, MapPin, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoriasApi, produtosApi, configApi } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import CartDrawer from '../components/cart/CartDrawer';
import ProductModal from '../components/menu/ProductModal';
import SkeletonCard from '../components/ui/SkeletonCard';

// Verifica se a loja está aberta com base na configuração
function verificarAberto(config) {
  if (!config) return null;
  const agora = new Date();
  const hora  = agora.toTimeString().slice(0, 5); // "HH:MM"
  const dia   = agora.getDay().toString();
  const dias  = config.diasFuncionamento?.split(',') || [];
  return dias.includes(dia) && hora >= config.horarioAbre && hora <= config.horarioFecha;
}

export default function MenuPage() {
  const [config, setConfig]                     = useState(null);
  const [categorias, setCategorias]             = useState([]);
  const [produtos, setProdutos]                 = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [busca, setBusca]                       = useState('');
  const [categoriaAtiva, setCategoriaAtiva]     = useState('todos');
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const { totalItems, openCart } = useCartStore();
  const categoriasRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const [cfg, cats, prods] = await Promise.all([
          configApi.get(), categoriasApi.list(), produtosApi.list(),
        ]);
        setConfig(cfg);
        setCategorias(cats);
        setProdutos(prods);
      } catch {
        toast.error('Erro ao carregar cardápio');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const isAberto = verificarAberto(config);

  const produtosFiltrados = produtos.filter((p) => {
    const okCat  = categoriaAtiva === 'todos' || p.categoriaId === categoriaAtiva;
    const okBusc = !busca || p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.descricao?.toLowerCase().includes(busca.toLowerCase());
    return okCat && okBusc;
  });

  const destaques = produtos.filter((p) => p.destaque || p.maisVendido).slice(0, 4);

  return (
    <div className="min-h-screen bg-brand-black">

      {/* ── Header ──────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-brand-dark/95 backdrop-blur-xl border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

          {/* Logo + nome */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-red rounded-xl flex items-center justify-center font-display font-bold text-white text-lg shadow-glow-red">
              B
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-white text-xl block leading-tight">
                {config?.nomeEstabelecimento || 'Burger House'}
              </span>
              {isAberto !== null && (
                <span className={`text-xs font-semibold ${isAberto ? 'text-green-400' : 'text-red-400'}`}>
                  {isAberto ? '● Aberto agora' : '● Fechado agora'}
                </span>
              )}
            </div>
          </div>

          {/* Busca desktop */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted w-4 h-4" />
            <input
              className="input pl-10 py-2.5 text-sm"
              placeholder="Buscar lanche, bebida..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            {busca && (
              <button onClick={() => setBusca('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-brand-text-muted" />
              </button>
            )}
          </div>

          {/* Botão carrinho */}
          <button
            onClick={openCart}
            className="relative bg-brand-red hover:bg-brand-red-dark text-white p-2.5 rounded-xl transition-all active:scale-95 shadow-glow-red"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-white text-brand-red text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Busca mobile */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted w-4 h-4" />
            <input
              className="input pl-10 py-2.5 text-sm"
              placeholder="Buscar lanche, bebida..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            {busca && (
              <button onClick={() => setBusca('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-brand-text-muted" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Banner fechado ───────────────────────────── */}
      {isAberto === false && (
        <div className="bg-red-900/30 border-b border-red-800 px-4 py-3 text-center">
          <p className="text-red-300 text-sm font-medium">
            😴 Estamos fechados no momento.
            {config?.horarioAbre && (
              <span> Voltamos às <strong>{config.horarioAbre}</strong>.</span>
            )}
          </p>
        </div>
      )}

      {/* ── Hero ─────────────────────────────────────── */}
      {!busca && (
        <section className="bg-hero-gradient relative overflow-hidden">
          <div className="absolute inset-0 bg-red-glow pointer-events-none" />
          <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-xl"
            >
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {isAberto && <span className="badge-green">✓ Aberto agora</span>}
                <span className="badge-red">🔥 Promoções ativas</span>
              </div>

              <h1 className="font-display text-4xl md:text-5xl font-black text-white leading-tight mb-3">
                Sabor que{' '}
                <span className="text-brand-red">conquista</span>
              </h1>

              <p className="text-brand-text-muted text-base mb-6">
                Hambúrgueres artesanais com ingredientes selecionados.
                {config?.tempoPreparo && ` Prontos em ~${config.tempoPreparo} min.`}
              </p>

              {/* Infos rápidas */}
              <div className="flex flex-wrap gap-3 text-sm text-brand-text-muted">
                {config?.horarioAbre && (
                  <div className="flex items-center gap-2 bg-brand-card/50 px-3 py-1.5 rounded-lg border border-brand-border">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{config.horarioAbre} – {config.horarioFecha}</span>
                  </div>
                )}
                {config?.taxaEntregaPadrao !== undefined && (
                  <div className="flex items-center gap-2 bg-brand-card/50 px-3 py-1.5 rounded-lg border border-brand-border">
                    <span>🛵</span>
                    <span>Entrega R$ {Number(config.taxaEntregaPadrao).toFixed(2)}</span>
                  </div>
                )}
                {config?.enderecoCompleto && (
                  <div className="flex items-center gap-2 bg-brand-card/50 px-3 py-1.5 rounded-lg border border-brand-border">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{config.enderecoCompleto}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── Destaques ────────────────────────────────── */}
      {!busca && destaques.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-4">
            <Flame className="w-5 h-5 text-brand-red" />
            <h2 className="text-white font-bold text-lg">Mais Pedidos</h2>
            <div className="h-px flex-1 bg-brand-border" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {destaques.map((p, i) => (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => setProdutoSelecionado(p)}
                className="relative overflow-hidden rounded-2xl aspect-square group"
              >
                <img
                  src={p.imagem || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'}
                  alt={p.nome}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                  <p className="text-white font-bold text-sm leading-tight">{p.nome}</p>
                  <p className="text-brand-red font-bold text-sm mt-0.5">
                    {(p.precoPromocional || p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
                {p.maisVendido && (
                  <div className="absolute top-2 left-2">
                    <span className="badge-red text-[10px] px-1.5 py-0.5">🏆 Top</span>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* ── Categorias fixas ─────────────────────────── */}
      <div className="sticky top-16 z-30 bg-brand-dark/95 backdrop-blur-xl border-b border-brand-border">
        <div className="max-w-6xl mx-auto">
          <div
            ref={categoriasRef}
            className="flex gap-2 px-4 py-3 overflow-x-auto"
            style={{ scrollbarWidth: 'none' }}
          >
            <button
              onClick={() => setCategoriaAtiva('todos')}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                categoriaAtiva === 'todos'
                  ? 'bg-brand-red text-white shadow-glow-red'
                  : 'bg-brand-card text-brand-text-muted border border-brand-border hover:text-white'
              }`}
            >
              🍽️ Tudo
            </button>
            {categorias.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoriaAtiva(cat.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  categoriaAtiva === cat.id
                    ? 'bg-brand-red text-white shadow-glow-red'
                    : 'bg-brand-card text-brand-text-muted border border-brand-border hover:text-white'
                }`}
              >
                {cat.icone} {cat.nome}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Grid de produtos ─────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 py-6 pb-32">
        {busca && (
          <p className="text-brand-text-muted text-sm mb-4">
            {produtosFiltrados.length} resultado(s) para{' '}
            <strong className="text-white">"{busca}"</strong>
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : produtosFiltrados.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🍔</div>
            <p className="text-brand-text-muted text-lg">Nenhum produto encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {produtosFiltrados.map((produto, i) => (
                <ProductCard key={produto.id} produto={produto} index={i} onSelect={setProdutoSelecionado} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* ── WhatsApp flutuante ───────────────────────── */}
      {config?.whatsappLoja && (
        <a
          href={`https://wa.me/${config.whatsappLoja}?text=Olá! Vim pelo cardápio online 😊`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-6 z-40 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 animate-bounce-soft"
          title="Fale conosco no WhatsApp"
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </a>
      )}

      <CartDrawer />

      <AnimatePresence>
        {produtoSelecionado && (
          <ProductModal produto={produtoSelecionado} onClose={() => setProdutoSelecionado(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Card de produto ───────────────────────────────────────
function ProductCard({ produto, index, onSelect }) {
  const precoFinal = produto.precoPromocional || produto.preco;
  const temPromocao = !!produto.precoPromocional;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      onClick={() => onSelect(produto)}
      className={`card-hover group ${!produto.disponivel ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {/* Imagem */}
      <div className="relative overflow-hidden rounded-t-2xl aspect-[4/3]">
        <img
          src={produto.imagem || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600'}
          alt={produto.nome}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {produto.maisVendido && <span className="badge-red">🏆 Mais Vendido</span>}
          {produto.destaque && !produto.maisVendido && <span className="badge-yellow">⭐ Destaque</span>}
          {temPromocao && <span className="badge-green">🎯 Promoção</span>}
        </div>

        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/70 text-white text-xs px-2 py-1 rounded-lg">
          <Clock className="w-3 h-3" />
          <span>{produto.tempoPreparoMin}-{produto.tempoPreparoMax} min</span>
        </div>

        {!produto.disponivel && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-brand-red/90 text-white text-sm font-bold px-4 py-2 rounded-xl">Esgotado</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-bold text-white text-base leading-tight mb-1 group-hover:text-brand-red transition-colors">
          {produto.nome}
        </h3>
        <p className="text-brand-text-muted text-sm line-clamp-2 mb-3 leading-relaxed">
          {produto.descricao}
        </p>

        <div className="flex items-center justify-between">
          <div>
            {temPromocao && (
              <p className="price-old">
                {produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            )}
            <p className={temPromocao ? 'price-promo' : 'price'}>
              {precoFinal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>

          <button
            disabled={!produto.disponivel}
            className="w-9 h-9 bg-brand-red hover:bg-brand-red-dark disabled:bg-brand-muted rounded-xl flex items-center justify-center transition-all active:scale-90 shadow-glow-red"
          >
            <span className="text-white text-xl leading-none">+</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
