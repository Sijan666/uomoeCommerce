import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

const RootLayouts = () => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (isAdminRoute) return <Outlet />;

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
};

export default RootLayouts;
