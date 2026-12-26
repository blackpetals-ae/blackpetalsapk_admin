import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { connectSupabase } from './lib/supabase'

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 10_000, retry: 1 } } })

const root = createRoot(document.getElementById('root'))

try {
  await connectSupabase()
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
        <Toaster position="top-right" />
      </QueryClientProvider>
    </StrictMode>,
  )
} catch (e) {
  console.error(e)
  root.render(<p className="p-8 text-center">App Studio could not start. Please refresh the page.</p>)
}
