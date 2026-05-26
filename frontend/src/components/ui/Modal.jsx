// src/components/ui/Modal.jsx
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, maxWidth = 'max-w-lg' }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className={`fixed inset-0 z-50 flex items-center justify-center p-4`}
      >
        <div className={`bg-brand-dark border border-brand-border rounded-3xl w-full ${maxWidth} p-6 shadow-2xl max-h-[90vh] overflow-y-auto`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-bold text-xl">{title}</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-brand-card transition-colors">
              <X className="w-4 h-4 text-brand-text-muted" />
            </button>
          </div>
          {children}
        </div>
      </motion.div>
    </>
  );
}
