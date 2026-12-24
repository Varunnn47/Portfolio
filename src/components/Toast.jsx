import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, X } from 'lucide-react'

const Toast = ({ toasts, removeToast }) => {
  return (
    <div role="status" aria-live="polite" className="fixed top-4 right-4 left-4 sm:left-auto z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg sm:min-w-80 ${
              toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
            } text-white`}
          >
            {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span className="flex-1">{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default Toast