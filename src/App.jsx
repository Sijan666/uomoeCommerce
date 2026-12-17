import React, { Suspense, lazy, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

import RootLayouts from "./components/layouts/RootLayouts";
import Loader from "./components/Loader";
import Maintenance from "./components/pages/Maintenance";
import AccessRestricted from "./components/pages/AccessRestricted";
import { useShop } from "./context/ShopContext";
import { DEFAULT_SETTINGS, SETTINGS_KEY } from "./components/dashboard/dashboardUtils";

const Home = lazy(() => import("./components/pages/Home"));
const Error = lazy(() => import("./components/pages/Error"));
const Blog = lazy(() => import("./components/pages/Blog"));
const BlogPost = lazy(() => import("./components/pages/BlogPost"));
const FAQ = lazy(() => import("./components/pages/FAQ"));
const Shop = lazy(() => import("./components/pages/Shop"));
const ContactUs = lazy(() => import("./components/pages/ContactUs"));
const About = lazy(() => import("./components/pages/About"));
const Locator = lazy(() => import("./components/pages/Locator"));
const TermsAndCondition = lazy(() => import("./components/pages/TermsAndCondition"));
const BlogList = lazy(() => import("./components/pages/BlogList"));
const ComingSoon = lazy(() => import("./components/pages/ComingSoon"));
const Cart = lazy(() => import("./components/pages/Cart"));
const Checkout = lazy(() => import("./components/pages/Checkout"));
const Wishlist = lazy(() => import("./components/pages/Wishlist"));
const ReceivedOrder = lazy(() => import("./components/pages/ReceivedOrder"));
const Login = lazy(() => import("./components/pages/Login"));
const Register = lazy(() => import("./components/pages/Register"));
const Profile = lazy(() => import("./components/pages/Profile"));
const Tracking = lazy(() => import("./components/pages/Tracking"));
const Dashboard = lazy(() => import("./components/pages/Dashboard"));
const ProductDetails = lazy(() => import("./components/pages/ProductDetails"));

const readMaintenanceSettings = () => {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw === null) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? { ...DEFAULT_SETTINGS, ...parsed }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

function App() {
  const { user: currentUser } = useShop();
  const location = useLocation();
  const [settings, setSettings] = useState(() => readMaintenanceSettings());

  useEffect(() => {
    const syncSettings = () => setSettings(readMaintenanceSettings());
    window.addEventListener("storage", syncSettings);
    window.addEventListener("uomo-settings-updated", syncSettings);
    return () => {
      window.removeEventListener("storage", syncSettings);
      window.removeEventListener("uomo-settings-updated", syncSettings);
    };
  }, []);

  const isAdmin =
    Boolean(currentUser?.email) &&
    currentUser.email.trim().toLowerCase() === "majharulislamsijan.dev@gmail.com";
  const pathname = location.pathname;
  const isDashboardRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAlwaysAllowedRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/dashboard/");
  const showMaintenance =
    Boolean(settings.maintenanceMode) && !isAdmin && !isAlwaysAllowedRoute;

  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.5, smoothWheel: true }}>
      <Suspense fallback={<Loader />}>
        {showMaintenance ? (
          <Maintenance />
        ) : isAdmin ? (
          <Routes>
            <Route path="/" element={<RootLayouts />}>
              <Route index element={<Home />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product" element={<ProductDetails />} />
              <Route path="/product/:slug" element={<ProductDetails />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/about" element={<About />} />
              <Route path="/shopList" element={<Shop />} />
              <Route path="/locator" element={<Locator />} />
              <Route path="/terms" element={<TermsAndCondition />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/blogList" element={<BlogList />} />
              <Route path="/comingSoon" element={<ComingSoon />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/shipping" element={<Navigate replace to="/checkout" />} />
              <Route path="/receivedOrder" element={<ReceivedOrder />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/tracking" element={<Tracking />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
            <Route path="*" element={<Error />} />
          </Routes>
        ) : (
          <AccessRestricted />
        )}
      </Suspense>
    </ReactLenis>
  );
}

export default App;
