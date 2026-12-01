import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WalletProvider } from './context/WalletContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import { ToastProvider } from './components/Toast';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Lobby from './pages/Lobby';
import Wallet from './pages/Wallet';
import Referral from './pages/Referral';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import GameShell from './games/GameShell';

function AppLayout() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const isEarnPage = pathname === '/referral';

  return (
    <div className="min-h-screen bg-[#f36b12]">
      <div className="mx-auto min-h-screen w-full max-w-[420px] bg-gradient-to-b from-[#ff8c1f] via-[#f97816] to-[#f35d0b] shadow-2xl shadow-orange-950/20">
        {!isEarnPage && <Navbar />}
        <main className={isAuthenticated && !isEarnPage ? 'pb-20' : ''}>
          <Outlet />
        </main>
        {isAuthenticated && <BottomNav />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WalletProvider>
          <ToastProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route element={<PublicOnlyRoute />}>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                </Route>

                <Route element={<ProtectedRoute />}>
                  <Route path="/" element={<Navigate to="/lobby" replace />} />
                  <Route path="/lobby" element={<Lobby />} />
                  <Route path="/wallet" element={<Wallet />} />
                  <Route path="/referral" element={<Referral />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/games/:gameId" element={<GameShell />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </ToastProvider>
        </WalletProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}