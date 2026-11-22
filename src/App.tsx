import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import WatchlistScreen from './screens/WatchlistScreen'
import AssetDetailScreen from './screens/AssetDetailScreen'
import AddTickerScreen from './screens/AddTickerScreen'
import DolaresScreen from './screens/DolaresScreen'
import NoticiasScreen from './screens/NoticiasScreen'
import NoticiaDetailScreen from './screens/NoticiaDetailScreen'
import BottomNav, { TopNav } from './components/BottomNav'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-dvh w-full flex-col bg-[#fafafa]">
        <TopNav />
        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<WatchlistScreen />} />
            <Route path="/asset/:symbol" element={<AssetDetailScreen />} />
            <Route path="/add" element={<AddTickerScreen />} />
            <Route path="/dolares" element={<DolaresScreen />} />
            <Route path="/noticias" element={<NoticiasScreen />} />
            <Route path="/noticias/:index" element={<NoticiaDetailScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <BottomNav />
      </div>
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-sm text-sm',
        }}
      />
    </BrowserRouter>
  )
}
