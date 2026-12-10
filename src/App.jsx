import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import ErrorBoundary from "./components/ErrorBoundary";
import ConsentManager from "./components/ConsentManager";
import SiemeEntryLoader from "./components/ui/sieme-entry-loader";
import IntelligenceEntryLoader from "./components/ui/intelligence-entry-loader";
import { siteConfig } from "./config/site";
import { getIsConstrainedDevice } from "./hooks/use-in-view-safe";
import { captureUtmParams } from "./lib/utm";
import Home from "./pages/home";

const Products = lazy(() => import("./pages/product"));
const ProductPage = lazy(() => import("./pages/product-page"));
const ProductDetailPage = lazy(() => import("./pages/product-detail"));
const Intelligence = lazy(() => import("./pages/intelligence"));
const About = lazy(() => import("./pages/about"));
const Careers = lazy(() => import("./pages/careers"));
const Contact = lazy(() => import("./pages/contact"));
const Auth = lazy(() => import("./pages/auth"));
const NotFound = lazy(() => import("./pages/notFound"));
const PrivacyPolicy = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsOfService = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.TermsOfService }))
);
const CookiePolicy = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.CookiePolicy }))
);
const SecurityPage = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.SecurityPage }))
);
const RefundPolicy = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.RefundPolicy }))
);
const ShippingPolicy = lazy(() =>
  import("./pages/legal").then((m) => ({ default: m.ShippingPolicy }))
);

function EntryLoaders() {
  const { pathname } = useLocation();
  return (
    <>
      <SiemeEntryLoader />
      {pathname === "/intelligence" && <IntelligenceEntryLoader />}
    </>
  );
}

function ScrollAndUtmHandler() {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    captureUtmParams(search);
  }, [search]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash]);

  return null;
}

/**
 * Hands off from the static boot screen in index.html. The entry loader (when
 * shown) mounts in the same commit at a higher z-index, so dropping the boot
 * screen here is seamless and never exposes the prerendered SEO markup.
 */
function useReleaseBootScreen() {
  useEffect(() => {
    window.__siemeMounted = true;
    document.documentElement.classList.remove("sieme-boot");
  }, []);
}

function App() {
  const isConstrained = getIsConstrainedDevice();
  useReleaseBootScreen();

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <EntryLoaders />
        <ScrollAndUtmHandler />
        <div className="relative min-h-screen bg-white text-zinc-950 flex flex-col overflow-x-clip">
          {/* Subtle ambient navy + teal glow (skipped on constrained GPUs) */}
          {!isConstrained && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 overflow-hidden z-0"
            >
              <div className="absolute -top-48 left-1/3 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.10)_0%,transparent_68%)]" />
              <div className="absolute bottom-0 right-1/4 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(30,58,138,0.10)_0%,transparent_68%)]" />
            </div>
          )}

          <Navbar />

          <main className="relative z-10 flex-1 pt-16 flex flex-col">
            <div className="flex-1">
              <Suspense fallback={<div className="min-h-[85vh] bg-white" />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/business-solutions" element={<Products />} />
                  <Route path="/product" element={<ProductPage />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/products" element={<ProductPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/intelligence" element={<Intelligence />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/careers" element={<Careers />} />
                  <Route path="/contact" element={<Contact />} />
                  {siteConfig.features.authEnabled && (
                    <Route path="/auth" element={<Auth />} />
                  )}
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsOfService />} />
                  <Route path="/cookies" element={<CookiePolicy />} />
                  <Route path="/security" element={<SecurityPage />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/shipping-policy" element={<ShippingPolicy />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </div>
            <Footer />
          </main>
          <ConsentManager />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
