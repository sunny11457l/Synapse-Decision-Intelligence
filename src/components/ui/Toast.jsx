import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useEffect } from 'react';

const ICONS = { success: CheckCircle, error: AlertCircle, info: Info };
const COLORS = { success: '#10b981', error: '#f43f5e', info: '#06b6d4' };

export default function Toast({ message, type = 'success', onClose }) {
  const Icon = ICONS[type] || Info;
  const color = COLORS[type] || COLORS.info;

  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        className="toast"
        initial={{ opacity: 0, y: 20, x: 20 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        exit={{ opacity: 0, y: 20 }}
      >
        <Icon size={18} color={color} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 14, flex: 1 }}>{message}</span>
        <button className="btn-icon" style={{ padding: 4, border: 'none' }} onClick={onClose}>
          <X size={14} />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
