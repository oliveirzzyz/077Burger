// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { lazy, Suspense } from 'react';
import { useAuthStore } from './stores/authStore';

// Lazy loading das páginas
const MenuPage      = lazy(() => import('./pages/MenuPage'));
const CheckoutPage  = lazy(() => import('./pages/CheckoutPage'));
const PedidoPage    = lazy(() => import('./pages/PedidoPage'));
const LoginPage     = lazy(() => import('./pages/admin/LoginPage'));
const AdminLayout   = lazy(() => import('./pages/admin/AdminLayout'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const ProdutosAdmin = lazy(() => import('./pages/admin/ProdutosAdmin'));
const PedidosAdmin  = lazy(() => import('./pages/admin/PedidosAdmin'));
const CuponsAdmin      = lazy(() => import('./pages/admin/CuponsAdmin'));
const ConfigsAdmin     = lazy(() => import('./pages/admin/ConfigsAdmin'));
const CategoriasAdmin  = lazy(() => import('./pages/admin/CategoriasAdmin'));
const AdicionaisAdmin  = lazy(() => import('./pages/admin/AdicionaisAdmin'));
const ClientesAdmin    = lazy(() => import('./pages/admin/ClientesAdmin'));
const QRCodePage       = lazy(() => import('./pages/admin/QRCodePage'));

// Loading global
function PageLoader() {
  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-brand-red border-t-transparent animate-spin" />
        <p className="text-brand-text-muted text-sm font-body">Carregando...</p>
      </div>
    </div>
  );
}

// Guard de rota admin
function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1A1A1A',
            color: '#F0F0F0',
            border: '1px solid #2A2A2A',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#E63946', secondary: '#fff' },
            duration: 3000,
          },
          error: { duration: 4000 },
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Cardápio público ─────────────────────── */}
          <Route path="/"          element={<MenuPage />} />
          <Route path="/checkout"  element={<CheckoutPage />} />
          <Route path="/pedido/:id" element={<PedidoPage />} />

          {/* ── Admin ────────────────────────────────── */}
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin" element={
            <PrivateRoute><AdminLayout /></PrivateRoute>
          }>
            <Route index element={<DashboardPage />} />
            <Route path="produtos"    element={<ProdutosAdmin />} />
            <Route path="pedidos"     element={<PedidosAdmin />} />
            <Route path="categorias"  element={<CategoriasAdmin />} />
            <Route path="adicionais"  element={<AdicionaisAdmin />} />
            <Route path="clientes"    element={<ClientesAdmin />} />
            <Route path="cupons"      element={<CuponsAdmin />} />
            <Route path="configuracoes" element={<ConfigsAdmin />} />
            <Route path="qrcode"        element={<QRCodePage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
