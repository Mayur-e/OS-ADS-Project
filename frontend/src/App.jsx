import Dashboard from './pages/Dashboard'
import { AppProvider } from './context/AppContext'
import { ToastProvider } from './hooks/useToast.jsx'

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Dashboard />
      </ToastProvider>
    </AppProvider>
  )
}
