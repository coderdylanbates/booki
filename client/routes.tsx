import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'
import Shelf from './components/Shelf.tsx'
import SignUpForm from './components/SignUpForm.tsx'

export default createRoutesFromElements(
  <>
    <Route path="/" element={<App />} />
    <Route path="shelf" element={<Shelf />} />
    <Route path="/signup" element={<SignUpForm />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
  </>,
)
