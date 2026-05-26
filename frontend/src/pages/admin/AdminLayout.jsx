// src/pages/admin/AdminLayout.jsx
// Layout melhorado com: sino de notificação, contador de pedidos pendentes,
// QR Code no menu lateral e ícones corretos para cada seção

import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Package, ClipboardList, Tag,
  Settings, LogOut, Menu, X, Bell, BellOff,
  ChevronRight, Users, QrCode, Layers, Plus,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useOrderSound } from '../../hooks/useOrderSound';
import { pedidosApi } from '../../services/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/admin',               label: 'Dashboard',    icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos',       label: 'Pedidos',      icon: ClipboardList   },
  { to: '/admin/produtos',      label: 'Produtos',     icon: Package         },
  { to: '/admin/categorias',    label: 'Categorias',   icon: Layers          },
  { to: '/admin/adicionais',    label: 'Adicionais',   icon: Plus            },
  { to: '/admin/clientes',      label: 'Clientes',     icon: Users           },
  { to: '/admin/cupons',        label: 'Cupons',       icon: Tag             },
  { to: '/admin/qrcode',        label: 'QR Code',      icon: QrCode          },
  { to: '/admin/configuracoes', label: 'Configurações',icon: Settings        },
];

export default function AdminLayout() {
  const navigate                  = useNavigate();
  const { usuario, logout }       = useAuthStore();
  const { playSound }             = useOrderSound();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [somAtivo, setSomAtivo]   = useState(true);
  const [pedidosPendentes, setPedidosPendentes] = useState(0);
  const [notificacoes, setNotificacoes] = useState(0);

  useEffect(() => {
    // Buscar pedidos pendentes ao carregar
    pedidosApi.list({ status: 'PENDENTE', limit: 1 })
      .then((r) => setPedidosPendentes(r.total || 0))
      .catch(() => {});

    // Socket para notificações em tempo real
    const socket = io(
      import.meta.env.VITE_API_URL?.replace('/api', '') || '',
      { path: '/socket.io', transports: ['websocket', 'polling'] }
    );
    socket.emit('join:admin');

    socket.on('novo:pedido', (pedido) => {
      if (somAtivo) playSound();
      setPedidosPendentes((n) => n + 1);
      setNotificacoes((n) => n + 1);
    });

    socket.on('pedido:atualizado', () => {
      pedidosApi.list({ status: 'PENDENTE', limit: 1 })
        .then((r) => setPedidosPendentes(r.total || 0))
        .catch(() => {});
    });

    return () => socket.disconnect();
  }, [somAtivo, playSound]);

  const handleLogout = () => {
    logout();
    toast.success('Até logo!');
    navigate('/admin/login');
  };

  const Sidebar = ({ mobile = false }) => (
    <aside className={`bg-brand-dark border-r border-brand-border flex flex-col ${mobile ? 'w-64' : 'w-64 hidden lg:flex'} h-full`}>

      {/* Logo */}
      <div className="p-5 border-b border-brand-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-red rounded-xl flex items-center justify-center font-display font-black text-white text-lg shadow-glow-red">
            B
          </div>
          <div>
            <p className="text-white font-bold text-sm">Burger House</p>
            <p className="text-brand-text-muted text-xs">Painel Admin</p>
          </div>
        </div>
        {mobile && (
          <button onClick={() => setSidebarOpen(false)} className="text-brand-text-muted hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => mobile && setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium group ${
                isActive
                  ? 'bg-brand-red text-white shadow-glow-red'
                  : 'text-brand-text-muted hover:text-white hover:bg-brand-card'
              }`
            }
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1">{item.label}</span>
            {/* Badge de pedidos pendentes no item Pedidos */}
            {item.to === '/admin/pedidos' && pedidosPendentes > 0 && (
              <span className="bg-brand-red text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                {pedidosPendentes > 9 ? '9+' : pedidosPendentes}
              </span>
            )}
            <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Som toggle + User */}
      <div className="p-4 border-t border-brand-border space-y-3">
        {/* Toggle de som */}
        <button
          onClick={() => {
            setSomAtivo((v) => !v);
            toast(somAtivo ? '🔇 Som desativado' : '🔔 Som ativado');
          }}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border text-xs transition-all ${
            somAtivo
              ? 'bg-green-900/20 border-green-800 text-green-400'
              : 'bg-brand-card border-brand-border text-brand-text-muted'
          }`}
        >
          {somAtivo ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          {somAtivo ? 'Som de pedido ativo' : 'Som desativado'}
        </button>

        {/* Info do usuário */}
        <div className="flex items-center gap-3 px-1">
          <div className="w-8 h-8 bg-brand-red rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {usuario?.nome?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{usuario?.nome}</p>
            <p className="text-brand-text-muted text-xs truncate">{usuario?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-brand-text-muted hover:text-brand-red transition-colors text-sm w-full px-2 py-2 rounded-lg hover:bg-brand-card"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-brand-black overflow-hidden">
      <Sidebar />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/70 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <div className="fixed left-0 top-0 h-full z-50 lg:hidden">
            <Sidebar mobile />
          </div>
        </>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-brand-dark border-b border-brand-border h-14 flex items-center justify-between px-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn-ghost p-2">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="btn-ghost text-xs hidden sm:flex items-center gap-1">
              Ver cardápio <ChevronRight className="w-3 h-3" />
            </a>

            {/* Sino com contador */}
            <button
              onClick={() => { setNotificacoes(0); navigate('/admin/pedidos'); }}
              className="relative btn-ghost p-2"
            >
              <Bell className="w-4 h-4" />
              {notificacoes > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-red text-white text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {notificacoes > 9 ? '9+' : notificacoes}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
