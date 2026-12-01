import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className={isAuthenticated ? 'pb-20 md:pb-8' : ''}>
        <Outlet />
      </main>
      {isAuthenticated && <BottomNav />}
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