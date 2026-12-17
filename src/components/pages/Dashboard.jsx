import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import logo from "/logo.png";
import AdminLayout from "../dashboard/AdminLayout";
import AnalyticsView from "../dashboard/AnalyticsView";
import CustomerManager from "../dashboard/CustomerManager";
import DashboardOverview from "../dashboard/DashboardOverview";
import InventoryAlerts from "../dashboard/InventoryAlerts";
import MarketingPromos from "../dashboard/MarketingPromos";
import OrderManager from "../dashboard/OrderManager";
import ProductManager from "../dashboard/ProductManager";
import StoreSettings from "../dashboard/StoreSettings";
import { purgeLegacySeeds } from "../dashboard/dashboardUtils";
import { buttonStyles } from "../dashboard/DashboardUi";

const ADMIN_EMAIL = "majharulislamsijan.dev@gmail.com";

const VIEW_COMPONENTS = {
  overview: DashboardOverview,
  products: ProductManager,
  orders: OrderManager,
  customers: CustomerManager,
  marketing: MarketingPromos,
  inventory: InventoryAlerts,
  analytics: AnalyticsView,
  settings: StoreSettings,
};

const AdminAccessGate = ({ signedInEmail }) => {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen min-w-0 items-center justify-center overflow-x-clip bg-[#F7F5F2] px-3 py-8 font-sans text-[#171512] sm:px-6">
      <Container className="max-w-[560px]">
        <div className="rounded-3xl border border-[#E6E1D8] bg-white px-5 py-8 text-center shadow-[0_24px_70px_rgba(23,21,18,0.08)] sm:px-10 sm:py-12">
          <div className="mx-auto flex h-20 w-32 items-center justify-center rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2] px-4">
            <Image
              imgSrc={logo}
              imgAlt="UOMO"
              className="h-auto w-full object-contain"
              style={{ width: "auto" }}
            />
          </div>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C32929]">
            UOMO Command Center
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#171512] sm:text-3xl">
            Access Restricted
          </h1>
          <p className="mx-auto mt-3 max-w-md break-words text-sm leading-relaxed text-[#756F66]">
            Admin access only.{" "}
            {signedInEmail
              ? `You are signed in as ${signedInEmail}.`
              : "Sign in with the authorized administrator account to continue."}
          </p>
          <div className="mt-7 flex flex-col-reverse gap-2.5 min-[480px]:flex-row min-[480px]:justify-center">
            <Button
              type="button"
              onClick={() => navigate("/")}
              className={`${buttonStyles.secondary} w-full min-[480px]:w-auto`}
              btnText="Return to Store"
            />
            <Button
              type="button"
              onClick={() => navigate("/login", { state: { from: "/dashboard" } })}
              className={`${buttonStyles.primary} w-full min-[480px]:w-auto`}
              btnText="Sign In"
            />
          </div>
        </div>
      </Container>
    </main>
  );
};

const Dashboard = () => {
  const { user } = useShop();
  useState(() => {
    purgeLegacySeeds();
    return null;
  });
  const [activeView, setActiveView] = useState("overview");
  const [quickAddSignal, setQuickAddSignal] = useState(0);

  const handleNavigate = useCallback((view) => {
    setActiveView(view);
  }, []);

  const handleAddProduct = useCallback(() => {
    setActiveView("products");
    setQuickAddSignal((current) => current + 1);
  }, []);

  const handleQuickAddHandled = useCallback(() => {
    setQuickAddSignal(0);
  }, []);

  const isAdmin = String(user?.email || "").trim().toLowerCase() === ADMIN_EMAIL;

  if (!isAdmin) {
    return <AdminAccessGate signedInEmail={user?.email || ""} />;
  }

  const ActiveView = VIEW_COMPONENTS[activeView] || DashboardOverview;

  return (
    <AdminLayout
      activeView={activeView}
      onNavigate={handleNavigate}
      onAddProduct={handleAddProduct}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="min-w-0"
        >
          <ActiveView
            quickAddSignal={quickAddSignal}
            onQuickAddHandled={handleQuickAddHandled}
            onNavigate={handleNavigate}
            onAddProduct={handleAddProduct}
          />
        </motion.div>
      </AnimatePresence>
    </AdminLayout>
  );
};

export default Dashboard;
