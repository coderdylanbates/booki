import { createRoutesFromElements, Route } from 'react-router'
import App from './components/App.tsx'
import LandingPage from './components/LandingPage.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<LandingPage />} />
    <Route path="app" element={<App />} />
  </>,
)
