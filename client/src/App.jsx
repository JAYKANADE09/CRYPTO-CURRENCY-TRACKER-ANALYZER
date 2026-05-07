import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchMe } from './store/authSlice';
import { loadFxRate } from './store/cryptoSlice';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Watchlist from './pages/Watchlist';
import CoinDetail from './pages/CoinDetail';
import Journal from './pages/Journal';
import Compare from './pages/Compare';

const PrivateRoute = ({ children }) => {
  const { token } = useSelector((s) => s.auth);
  return token ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { token } = useSelector((s) => s.auth);
  return token ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe());
      dispatch(loadFxRate());
    }
  }, [token, dispatch]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1c2128', color: '#e6edf3', border: '1px solid #30363d' },
          success: { iconTheme: { primary: '#3fb950', secondary: '#1c2128' } },
          error:   { iconTheme: { primary: '#f85149', secondary: '#1c2128' } },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Navbar /><Dashboard /></PrivateRoute>} />
        <Route path="/portfolio" element={<PrivateRoute><Navbar /><Portfolio /></PrivateRoute>} />
        <Route path="/watchlist" element={<PrivateRoute><Navbar /><Watchlist /></PrivateRoute>} />
        <Route path="/journal"   element={<PrivateRoute><Navbar /><Journal /></PrivateRoute>} />
        <Route path="/compare"   element={<PrivateRoute><Navbar /><Compare /></PrivateRoute>} />
        <Route path="/coin/:id"  element={<PrivateRoute><Navbar /><CoinDetail /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
