import { createRoutesFromElements, Route } from 'react-router'

import App from './components/App.tsx'
import Shelf from './components/Shelf.tsx'

export default createRoutesFromElements(
  <>
    <Route index element={<App />} />
    <Route path="shelf" element={<Shelf />} />
  </>,
)
