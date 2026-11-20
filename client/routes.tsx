import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import LandingRedirect from './components/LandingRedirect.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<LandingRedirect />} />
    <Route path="/app" element={<App />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
  </>,
)
