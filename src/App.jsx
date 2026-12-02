import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ProductProvider, useProducts } from './context/ProductContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import ScrollToTop from './components/ScrollToTop';
import ShoppingCart from './components/ShoppingCart';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import Admin from './pages/Admin';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderConfirmed from './pages/OrderConfirmed';
import { useEffect, useState } from 'react';

const HashRedirect = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      const target = window.location.hash.slice(1);
      navigate(target, { replace: true });
    }
  }, [navigate]);

  return null;
};

const ProtectedAdmin = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      window.alert("You are not an admin!");
    }
  }, [user, isAdmin, loading]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user || !isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
};

const Toast = () => {
  const { showToast } = useProducts();
  return (
    <AnimatePresence>
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          className="fixed top-24 left-1/2 z-[200] px-6 py-3 bg-slate-900 text-white rounded-full shadow-2xl flex items-center gap-3 border border-slate-700"
        >
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest">{showToast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function App() {
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`https://alterra-node.onrender.com/api/settings?t=${Date.now()}`);
        const data = await response.json();
        if (data.status === 'success') {
          setSiteSettings(data.data);
          
          // DYNAMIC FAVICON UPDATE
          if (data.data.logo_url) {
            const favicon = document.querySelector('link[rel="icon"]');
            if (favicon) {
               favicon.href = data.data.logo_url;
            } else {
               const newFavicon = document.createElement('link');
               newFavicon.rel = 'icon';
               newFavicon.href = data.data.logo_url;
               document.head.appendChild(newFavicon);
            }
          }
        }
      } catch (err) {
        console.error('Settings fetch failed:', err);
      }
    };
    fetchSettings();
  }, []);

  return (
    <AuthProvider>
      <ProductProvider>
        <Router>
          <HashRedirect />
          <ScrollToTop />
          <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Toast />
            <Header logoUrl={siteSettings?.logo_url} />

            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-confirmed" element={<OrderConfirmed />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedAdmin>
                      <Admin />
                    </ProtectedAdmin>
                  }
                />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/my-orders" element={<Orders />} />
              </Routes>
            </main>

            <ShoppingCart />
            <Footer />
          </div>
        </Router>
      </ProductProvider>
    </AuthProvider>
  );
}

export default App;
