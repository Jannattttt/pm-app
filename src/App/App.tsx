import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { AppProviders } from './providers/AppProviders.tsx'
import { routes } from './routes/routes.tsx'

const router = createBrowserRouter(routes)

function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}

export default App
