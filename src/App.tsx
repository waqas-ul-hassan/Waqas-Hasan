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
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { applyPageMetadata, generateMetadata } from './lib/seo/metadata';
import { initAnalyticsIfConsented, trackPageView } from './lib/seo/analytics';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { WishlistPage } from './pages/WishlistPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PolicyPage } from './pages/PolicyPage';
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
      const id = location.hash.slice(1);
      const scrollToTarget = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.dispatchEvent(new Event('scroll'));
          return true;
        }
        return false;
      };
      if (!scrollToTarget()) {
        const timer = window.setTimeout(scrollToTarget, 60);
        return () => window.clearTimeout(timer);
      }
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    initAnalyticsIfConsented();
  }, []);

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      applyPageMetadata(generateMetadata({ page: 'home', pathname: '/' }));
    } else if (path.startsWith('/track-order')) {
      applyPageMetadata(
        generateMetadata({ page: 'track-order', pathname: '/track-order' })
      );
    } else if (path.startsWith('/wishlist')) {
      applyPageMetadata(
        generateMetadata({ page: 'wishlist', pathname: '/wishlist' })
      );
    } else if (path.startsWith('/checkout')) {
      applyPageMetadata(
        generateMetadata({ page: 'checkout', pathname: '/checkout' })
      );
    } else if (path.startsWith('/admin')) {
      applyPageMetadata(generateMetadata({ page: 'admin', pathname: '/admin' }));
    } else if (path.startsWith('/order/')) {
      const orderId = path.replace('/order/', '').split('/')[0];
      applyPageMetadata(
        generateMetadata({ page: 'order', pathname: path, orderId })
      );
    } else if (
      !path.startsWith('/collections') &&
      !path.startsWith('/product/') &&
      !path.startsWith('/policies/')
    ) {
      applyPageMetadata(generateMetadata({ page: 'not-found', pathname: path }));
    }

    trackPageView(path, document.title);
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

          <div className="min-h-screen flex flex-col bg-white text-[#111111]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/collections" element={<CollectionPage />} />
                <Route path="/collections/:slug" element={<CollectionPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/track-order" element={<TrackOrderPage />} />
                <Route path="/policies/:policySlug" element={<PolicyPage />} />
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
            <CookieConsentBanner />
          </div>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
