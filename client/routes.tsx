import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'
import LandingPage from './components/LandingPage.tsx'
import Shelf from './components/Shelf.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<LandingPage />} />
    <Route path="/app" element={<App />} />
    <Route path="shelf" element={<Shelf />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
  </>,
)
