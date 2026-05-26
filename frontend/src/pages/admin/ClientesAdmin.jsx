// src/pages/admin/ClientesAdmin.jsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Users, ShoppingBag, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ClientesAdmin() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');

  useEffect(() => {
    api.get('/clientes').then((r) => setClientes(r.data))
      .catch(() => toast.error('Erro ao carregar clientes'))
      .finally(() => setLoading(false));
  }, []);

  const filtrados = clientes.filter((c) =>
    !busca ||
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    c.whatsapp.includes(busca)
  );

  const totalFaturado = clientes.reduce((acc, c) => acc + (c.totalGasto || 0), 0);
  const totalPedidos  = clientes.reduce((acc, c) => acc + (c.totalPedidos || 0), 0);

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-white font-bold text-2xl font-display">Clientes</h1>
        <p className="text-brand-text-muted text-sm">{clientes.length} cliente(s) cadastrado(s)</p>
      </div>

      {/* Cards resumo */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Users,      label: 'Total de Clientes', value: clientes.length,                       color: 'text-blue-400' },
          { icon: ShoppingBag,label: 'Total de Pedidos',  value: totalPedidos,                          color: 'text-brand-red' },
          { icon: TrendingUp, label: 'Total Faturado',    value: `R$ ${totalFaturado.toFixed(2)}`,      color: 'text-green-400' },
        ].map((c) => (
          <div key={c.label} className="card p-4">
            <c.icon className={`w-5 h-5 ${c.color} mb-2`} />
            <p className="text-white font-bold text-xl">{c.value}</p>
            <p className="text-brand-text-muted text-xs mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Busca */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
        <input className="input pl-9 py-2.5 text-sm" placeholder="Buscar por nome ou WhatsApp..." value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {/* Tabela */}
      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-border">
                  {['Cliente', 'WhatsApp', 'Pedidos', 'Total Gasto', 'Pontos', 'Cadastro'].map((h) => (
                    <th key={h} className="text-left text-brand-text-muted text-xs uppercase tracking-wider py-3 px-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filtrados.map((c, i) => (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-brand-card/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-brand-red/20 border border-brand-red/30 rounded-full flex items-center justify-center text-brand-red text-sm font-bold flex-shrink-0">
                          {c.nome[0].toUpperCase()}
                        </div>
                        <span className="text-white font-medium">{c.nome}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <a href={`https://wa.me/55${c.whatsapp}`} target="_blank" rel="noopener noreferrer"
                        className="text-green-400 hover:text-green-300 transition-colors">
                        {c.whatsapp}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-white">{c._count?.pedidos || c.totalPedidos || 0}</td>
                    <td className="py-3 px-4 text-brand-red font-bold">R$ {(c.totalGasto || 0).toFixed(2)}</td>
                    <td className="py-3 px-4 text-yellow-400">⭐ {c.pontosFidelidade || 0}</td>
                    <td className="py-3 px-4 text-brand-text-muted text-xs">
                      {new Date(c.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filtrados.length === 0 && (
              <div className="py-12 text-center text-brand-text-muted">Nenhum cliente encontrado</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
