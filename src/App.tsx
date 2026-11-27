import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { LookbookDrawer } from './components/LookbookDrawer';
import { CinematicIntro } from './components/CinematicIntro';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { WishlistPage } from './pages/WishlistPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useStore } from './store/useStore';

function RouteEffects() {
  const location = useLocation();
  const searchOpen = useStore((s) => s.searchOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      document.title = "Brand Studio — Women's Shalwar Kameez | Created by Waqas";
    } else if (path.startsWith('/collections/new-arrivals')) {
      document.title = 'New Arrivals — Shalwar Kameez | Brand Studio';
    } else if (path.startsWith('/collections/stitched')) {
      document.title = 'Stitched Shalwar Kameez | Brand Studio';
    } else if (path.startsWith('/collections/unstitched')) {
      document.title = 'Unstitched Shalwar Kameez | Brand Studio';
    } else if (path.startsWith('/collections/festive')) {
      document.title = 'Festive Shalwar Kameez | Brand Studio';
    } else if (path.startsWith('/collections')) {
      document.title = "Women's Shalwar Kameez Collection | Brand Studio";
    } else if (path.startsWith('/track-order')) {
      document.title = 'Track Your Order | Brand Studio';
    } else if (path.startsWith('/wishlist')) {
      document.title = 'Saved Wishlist | Brand Studio';
    } else if (path.startsWith('/checkout')) {
      document.title = 'Checkout | Brand Studio';
    } else if (path.startsWith('/admin')) {
      document.title = 'Admin Studio | Brand Studio';
    } else if (path.startsWith('/order/')) {
      document.title = 'Order Confirmation | Brand Studio';
    } else if (!path.startsWith('/product/')) {
      document.title = 'Page Not Found | Brand Studio';
    }
  }, [location.pathname]);

  return null;
}

function LiveRegion() {
  const announcement = useStore((s) => s.cartAnnouncement);
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <RouteEffects />
          <LiveRegion />
          <CinematicIntro />

          <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#141414]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/collections" element={<CollectionPage />} />
                <Route path="/collections/:slug" element={<CollectionPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/track-order" element={<TrackOrderPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order/:orderId" element={<OrderConfirmationPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer />
            <SearchOverlay />
            <LookbookDrawer />
            <FloatingWhatsAppButton />
          </div>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
