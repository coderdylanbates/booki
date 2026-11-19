import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import SignUpForm from './components/SignUpForm.tsx'
import AuthRedirect from './components/AuthRedirect.tsx'

export default createRoutesFromElements(
  <>
    <Route path="/" element={<App />} />
    <Route path="/signup" element={<SignUpForm />} />
    <Route path="/auth/callback" element={<AuthRedirect />} />
  </>,
)
