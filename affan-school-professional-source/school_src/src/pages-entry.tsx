import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { getRouter } from './router'
import './styles.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('The app root element is missing.')
}

createRoot(rootElement).render(
  <TooltipProvider>
    <RouterProvider router={getRouter()} />
    <Toaster />
  </TooltipProvider>,
)
