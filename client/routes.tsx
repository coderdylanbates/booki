import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'
import LandingRedirect from './components/LandingRedirect.tsx'
import ProtectedRoute from './components/ProtectedRoute.tsx'
import Shelf from './components/Shelf.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<LandingRedirect />} />
    <Route path="/app" element={<App />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
    <Route element={<ProtectedRoute />}>
      <Route path="shelf" element={<Shelf />} />
    </Route>
  </>,
)
