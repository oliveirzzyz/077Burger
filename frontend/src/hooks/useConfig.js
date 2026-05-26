// src/hooks/useConfig.js
// Hook para buscar configurações da loja

import { useState, useEffect } from 'react';
import { configApi } from '../services/api';

export function useConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    configApi.get()
      .then(setConfig)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isAberto = () => {
    if (!config) return false;
    const agora = new Date();
    const hora = agora.toTimeString().slice(0, 5);
    const dia = agora.getDay().toString();
    const diasFuncionamento = config.diasFuncionamento?.split(',') || [];
    return (
      diasFuncionamento.includes(dia) &&
      hora >= config.horarioAbre &&
      hora <= config.horarioFecha
    );
  };

  return { config, loading, isAberto };
}
