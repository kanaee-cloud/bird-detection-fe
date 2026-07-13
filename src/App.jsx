import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import BirdGallery from './pages/BirdGallery'
import Detection from './pages/Detection'
import Statistics from './pages/Statistics'
import { useWebSocket } from './hooks/useWebSocket'

export default function App() {
  // Initialise global WebSocket connection
  useWebSocket()

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"           element={<Dashboard />} />
          <Route path="/gallery"    element={<BirdGallery />} />
          <Route path="/detection"  element={<Detection />} />
          <Route path="/statistics" element={<Statistics />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
