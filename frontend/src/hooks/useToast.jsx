import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const toast = {
    success: (msg, d) => addToast(msg, 'success', d),
    error:   (msg, d) => addToast(msg, 'error',   d),
    info:    (msg, d) => addToast(msg, 'info',     d),
    warn:    (msg, d) => addToast(msg, 'warn',     d),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id}
               className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-2xl
                           border text-sm font-medium max-w-sm pointer-events-auto
                           animate-toast-in
                           ${t.type === 'success' ? 'bg-emerald-950/95 border-emerald-700 text-emerald-300' : ''}
                           ${t.type === 'error'   ? 'bg-red-950/95    border-red-700    text-red-300'     : ''}
                           ${t.type === 'warn'    ? 'bg-amber-950/95  border-amber-700  text-amber-300'   : ''}
                           ${t.type === 'info'    ? 'bg-indigo-950/95 border-indigo-700 text-indigo-300'  : ''}`}>
            <span className="text-base flex-shrink-0">
              {t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : t.type === 'warn' ? '⚠️' : 'ℹ️'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx
}
