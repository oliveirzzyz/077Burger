// src/hooks/useOrderSound.js
// Toca um som quando chega pedido novo no painel admin

import { useCallback, useRef } from 'react';

export function useOrderSound() {
  const audioCtx = useRef(null);

  const playSound = useCallback(() => {
    try {
      // Cria contexto de áudio na primeira vez
      if (!audioCtx.current) {
        audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      const ctx = audioCtx.current;

      // Som de notificação — 3 bipes curtos
      const beeps = [
        { freq: 880, start: 0,    duration: 0.12 },
        { freq: 880, start: 0.18, duration: 0.12 },
        { freq: 1100,start: 0.36, duration: 0.2  },
      ];

      beeps.forEach(({ freq, start, duration }) => {
        const oscillator = ctx.createOscillator();
        const gainNode   = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.value = freq;

        gainNode.gain.setValueAtTime(0, ctx.currentTime + start);
        gainNode.gain.linearRampToValueAtTime(0.4, ctx.currentTime + start + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + start + duration);

        oscillator.start(ctx.currentTime + start);
        oscillator.stop(ctx.currentTime + start + duration + 0.05);
      });

    } catch (e) {
      // Silencioso se o navegador bloquear áudio
      console.log('Áudio não disponível:', e);
    }
  }, []);

  return { playSound };
}
