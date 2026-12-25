import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from '@/pages/HomePage'
import PlayerPage from '@/pages/PlayerPage'
import PlaylistPage from '@/pages/PlaylistPage'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/playlist/:playlistId" element={<PlaylistPage />} />
        <Route path="/player/:playlistId" element={<PlayerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  )
}

export default App
