// src/pages/admin/QRCodePage.jsx
// Gera o QR Code do cardápio para o dono imprimir e colar na mesa

import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Copy, CheckCircle, Smartphone, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QRCodePage() {
  const [copiado, setCopiado] = useState(false);
  const qrRef = useRef(null);

  // URL do cardápio — pega a URL atual do site
  const urlCardapio = window.location.origin.replace('/admin', '') || 'http://localhost:5173';

  const copiarLink = () => {
    navigator.clipboard.writeText(urlCardapio);
    setCopiado(true);
    toast.success('Link copiado!');
    setTimeout(() => setCopiado(false), 2000);
  };

  const baixarQR = () => {
    // Pega o SVG e converte para PNG para download
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 400;
    canvas.height = 400;

    // Fundo branco
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 400);

    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 400, 400);
      const link = document.createElement('a');
      link.download = 'qrcode-cardapio.png';
      link.href = canvas.toDataURL();
      link.click();
      URL.revokeObjectURL(url);
      toast.success('QR Code baixado!');
    };
    img.src = url;
  };

  const imprimir = () => {
    window.print();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-white font-bold text-2xl font-display">QR Code do Cardápio</h1>
        <p className="text-brand-text-muted text-sm mt-1">
          Imprima e cole nas mesas. Clientes escaneiam e fazem pedido direto pelo celular.
        </p>
      </div>

      {/* Card principal com QR */}
      <div className="card p-8 flex flex-col items-center gap-6">

        {/* QR Code */}
        <div
          ref={qrRef}
          className="bg-white p-6 rounded-2xl shadow-lg"
          id="qr-para-imprimir"
        >
          <QRCodeSVG
            value={urlCardapio}
            size={220}
            bgColor="#ffffff"
            fgColor="#0A0A0A"
            level="H"
            includeMargin={false}
          />
          <p className="text-center text-gray-600 text-sm mt-4 font-medium">
            Escaneie e peça agora!
          </p>
        </div>

        {/* URL */}
        <div className="w-full bg-brand-dark border border-brand-border rounded-xl p-4 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-brand-text-muted text-xs mb-1">Link do seu cardápio</p>
            <p className="text-white text-sm font-mono truncate">{urlCardapio}</p>
          </div>
          <button
            onClick={copiarLink}
            className="flex-shrink-0 flex items-center gap-2 bg-brand-card hover:bg-brand-muted border border-brand-border rounded-xl px-4 py-2 text-sm text-white transition-all"
          >
            {copiado
              ? <><CheckCircle className="w-4 h-4 text-green-400" /><span className="text-green-400">Copiado!</span></>
              : <><Copy className="w-4 h-4" /><span>Copiar</span></>
            }
          </button>
        </div>

        {/* Botões de ação */}
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            onClick={baixarQR}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Baixar PNG
          </button>
          <button
            onClick={imprimir}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Dicas de uso */}
      <div className="card p-5 space-y-4">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-brand-red" />
          Como usar o QR Code
        </h3>
        <div className="space-y-3">
          {[
            { emoji: '🖨️', title: 'Imprima o QR Code', desc: 'Clique em "Imprimir" ou baixe o PNG e imprima em qualquer impressora.' },
            { emoji: '🪑', title: 'Cole nas mesas', desc: 'Plastifique o QR Code e fixe em cada mesa. Ou use um display de mesa.' },
            { emoji: '📱', title: 'Cliente escaneia', desc: 'O cliente aponta a câmera do celular para o QR Code. Abre o cardápio na hora.' },
            { emoji: '🍔', title: 'Pedido feito!', desc: 'O cliente escolhe, manda o pedido e você recebe no WhatsApp e no painel.' },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <span className="text-xl flex-shrink-0">{item.emoji}</span>
              <div>
                <p className="text-white text-sm font-medium">{item.title}</p>
                <p className="text-brand-text-muted text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compartilhar no WhatsApp */}
      <a
        href={`https://wa.me/?text=Acesse%20nosso%20card%C3%A1pio%20online%20e%20fa%C3%A7a%20seu%20pedido%3A%20${encodeURIComponent(urlCardapio)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-3 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-all"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
        Compartilhar link no WhatsApp
      </a>
    </div>
  );
}
