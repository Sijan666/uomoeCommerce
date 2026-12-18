import Container from "../Container";
import CartDrawer from "../CartDrawer";
import Image from "../Image";
import logo from "/logo.png";
import {
  FaFacebookF,
  FaInstagram,
  FaPinterest,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { MdKeyboardArrowRight } from "react-icons/md";
import {
  ArrowRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import Button from "../Button";
import { useShop } from "../../context/ShopContext";
import ProductCard from "../ProductCard";



const Header = () => {
  const [show, setShow] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [activeMenu, setActiveMenu] = useState("main");
  const [showPage, setShowPage] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [drawerSearchOpen, setDrawerSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const mobileNavRef = useRef(null);
  const {
    cartCount,
    wishlistCount,
    products,
    user,
  } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const searchResults = normalizedSearch
    ? products.filter((product) =>
        [product.title, product.category, product.brand, ...(product.tags || [])]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedSearch)),
      ).slice(0, 6)
    : [];
  const drawerSearchResults = normalizedSearch
    ? products
        .filter((product) =>
          [product.title, product.brand, product.category, product.slug]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(normalizedSearch),
            ),
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSearch(false);
        setShowCart(false);
        setShowLogin(false);
        setShow(false);
        setActiveMenu("main");
        setShowPage(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!show && !showCart && !showSearch) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [show, showCart, showSearch]);

  useEffect(() => {
    if (!showSearch) return undefined;

    const closeSearchOnOutsideClick = (event) => {
      if (
        !searchRef.current?.contains(event.target) &&
        !mobileSearchRef.current?.contains(event.target)
      ) {
        setShowSearch(false);
      }
    };

    document.addEventListener("mousedown", closeSearchOnOutsideClick);
    return () =>
      document.removeEventListener("mousedown", closeSearchOnOutsideClick);
  }, [showSearch]);

  useEffect(() => {
    setShowSearch(false);
    setDrawerSearchOpen(false);
    setShowCart(false);
    setShowLogin(false);
    setShow(false);
    setActiveMenu("main");
    setShowPage(false);
  }, [location.pathname, location.search]);

  const handleShow = () => {
    setShow(!show);
  };

  const handleCart = () => {
    setShowCart((current) => !current);
    setShowSearch(false);
    setShow(false);
    setActiveMenu("main");
  };

  const handleSearch = () => {
    setShowSearch((current) => !current);
    setShowPage(false);
    setShowCart(false);
    setShow(false);
  };

  const toggleDrawerSearch = () => {
    setDrawerSearchOpen((current) => !current);
  };

  const handleDrawerSearchClear = () => {
    if (searchQuery.trim()) {
      setSearchQuery("");
      return;
    }
    setDrawerSearchOpen(false);
  };

  const selectDrawerSearchProduct = (product) => {
    setDrawerSearchOpen(false);
    setSearchQuery("");
    setShow(false);
    setActiveMenu("main");
    navigate(`/product/${product.slug}`);
  };

  const openCartFromMobileMenu = () => {
    setShow(false);
    setActiveMenu("main");
    setShowSearch(false);
    setShowPage(false);
    setShowCart(true);
  };

  const closeDrawer = () => {
    setShow(false);
    setDrawerSearchOpen(false);
    setActiveMenu("main");
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    setShowSearch(false);
    setDrawerSearchOpen(false);
    setShow(false);
    navigate(`/shop?search=${encodeURIComponent(query)}`);
  };

  return (
    <>
      <header>
        <div className="pt-[29px] pb-[19px]">
          <Container>
            {/* large device header */}
            <div className="hidden lg:block ">
              <div className="flex flex-col lg:flex-row gap-y-5 lg:w-full lg:items-center">
                {/* right side */}
                <div className="logoandNav flex flex-col lg:flex-1 lg:flex-row gap-y-5 lg:gap-x-14 items-center">
                  {/* logo */}
                  <div className="logo">
                    <Link to={"/"}>
                      <Image imgSrc={logo} />
                    </Link>
                  </div>
                  {/* navbar */}
                  <nav className="lg:flex-1">
                    <ul className="flex gap-x-10 items-center mt-px lg:justify-center">
                      <li className="font-sans font-medium text-[14px] beforeAfterBlack">
                        <Link to={"/"}>HOME</Link>
                      </li>
                      <li className="font-sans font-medium text-[14px] beforeAfterBlack">
                        <Link to="/shop">SHOP</Link>
                      </li>
                      <li className="font-sans font-medium text-[14px] beforeAfterBlack">
                        <Link to="/blog" aria-current={location.pathname === "/blog" ? "page" : undefined}>JOURNAL</Link>
                      </li>
                      <div
                        className="pages relative"
                        onMouseEnter={() => setShowPage(true)}
                        onMouseLeave={() => setShowPage(false)}
                      >
                        <li
                          className="font-sans font-medium text-[14px] beforeAfterBlack relative"
                        >
                          PAGES
                        </li>
                        {showPage && (
                          <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[420px] z-99">
                            <div className="p-10 bg-white border-t border-b border-[#E4E4E4] shadow-md">
                            <div className="product">
                              <div className="grid grid-cols-2 gap-x-10 gap-y-4 mt-3">
                                <Link
                                  to="/about"
                                  className="text-sm tracking-wide text-[#222222] font-sans hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  About Us
                                </Link>
                                <Link
                                  to="/locator"
                                  className="text-sm tracking-wide text-[#222222] font-sans hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Store Locator
                                </Link>
                                <Link
                                  to="/tracking"
                                  className="text-sm tracking-wide text-[#222222] font-sans hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Order Tracking
                                </Link>
                                <Link
                                  to="/faq"
                                  className="text-sm tracking-wide text-[#222222] font-sans hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  FAQ &amp; Shipping
                                </Link>
                                <Link
                                  to="/terms"
                                  className="text-sm tracking-wide text-[#222222] font-sans hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Terms &amp; Conditions
                                </Link>
                              </div>
                            </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <li className="font-sans font-medium text-[14px] beforeAfterBlack">
                        <Link to="/contact">CONTACT</Link>
                      </li>
                    </ul>
                  </nav>
                </div>
                {/* right side */}
                <div className="icons hidden lg:block">
                  <div className="flex items-center gap-6">
                    {/* search bar */}
                    <div className="search" ref={searchRef}>
                      <Button
                        btnText={<Search size={20} strokeWidth={1.75} className="cursor-pointer transition-opacity hover:opacity-60" />}
                        onClick={handleSearch}
                        className="flex h-5 w-5 items-center justify-center border-0 bg-transparent p-0 leading-none"
                        aria-label="Open product search"
                        aria-expanded={showSearch}
                      />
                      <div
                        inert={!showSearch}
                        aria-hidden={!showSearch}
                        className={`absolute md:top-30 lg:top-19 left-0 p-10 w-full bg-white z-99 border-t border-b border-[#E4E4E4] transition-[opacity,visibility] duration-300 ease-in-out ${showSearch ? "visible opacity-100 pointer-events-auto" : "invisible opacity-0 pointer-events-none"}`}
                      >
                        <Container>
                          <div className="my-15">
                            <h4 className="text-sm font-medium font-sans text-[#767676]">
                              WHAT ARE YOU LOOKING FOR?
                            </h4>
                            <form
                              onSubmit={submitSearch}
                              className="pt-7.5 flex justify-between items-center"
                            >
                              <input
                                value={searchQuery}
                                onChange={(event) =>
                                  setSearchQuery(event.target.value)
                                }
                                type="text"
                                placeholder="SEARCH PRODUCTS"
                                className="py-2.5 border-b-2 border-[#767676] outline-none w-full text-sm font-medium font-sans text-[#767676]"
                              />
                              <div className="relative">
                                <Button
                                  type="submit"
                                  btnText={
                                    <Search
                                      size={20}
                                      strokeWidth={1.75}
                                      className="cursor-pointer absolute -top-1.5 right-0"
                                    />
                                  }
                                  className="border-0 bg-transparent p-0"
                                  aria-label="Search products"
                                />
                              </div>
                            </form>
                            {searchResults.length > 0 && (
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-6">
                                {searchResults.map((product) => (
                                  <ProductCard
                                    key={product.id}
                                    product={product}
                                    productId={product.id}
                                    productImg={product.thumbnail}
                                    productType={product.category}
                                    productTitle={product.title}
                                    productPrice={product.price}
                                    offerPrice={product.offerPrice}
                                  />
                                ))}
                              </div>
                            )}
                            <div className="pt-7.5 flex flex-col gap-[9px]">
                              <h4 className="text-sm font-medium font-sans text-[#767676]">
                                QUICKLINKS
                              </h4>
                              <ul className="flex flex-col gap-[9px] text-sm text-[#222222] font-sans">
                                <li className="leading-[35px] cursor-pointer">
                                  New Arrivals
                                </li>
                                <li className="leading-[35px] cursor-pointer">
                                  Dresses
                                </li>
                                <li className="leading-[35px] cursor-pointer">
                                  Accessories
                                </li>
                                <li className="leading-[35px] cursor-pointer">
                                  Footwear
                                </li>
                                <li className="leading-[35px] cursor-pointer">
                                  Sweatshirt
                                </li>
                              </ul>
                            </div>
                          </div>
                        </Container>
                      </div>
                    </div>
                    {/* login side bar */}
                    <div className="login flex h-5 w-5 items-center justify-center">
                      <Link to={user ? "/profile" : "/login"} aria-label="Account">
                        <UserRound size={20} strokeWidth={1.75} className="cursor-pointer transition-opacity hover:opacity-60" />
                      </Link>
                      {showLogin && (
                        <>
                          <div
                            onClick={() => setShowLogin(false)}
                            className="fixed inset-0 bg-black/30 z-999"
                          />
                          <div className="fixed top-0 right-0 h-full w-full max-w-[420px] bg-white px-10 py-[33px] shadow-lg z-1000 overflow-y-auto animate-slideIn">
                            <div className="flex justify-between items-center mb-[31px]">
                              <h2 className="font-sans font-medium text-[16px] text-[#222222] uppercase">
                                Login
                              </h2>
                              <Button
                                btnText={<X size={20} strokeWidth={1.75} />}
                                onClick={() => setShowLogin(false)}
                                className="border-0 bg-transparent p-0"
                                aria-label="Close account panel"
                              />
                            </div>
                            <form>
                                <div className="flex flex-col items-center gap-7.5">
                                    {/* name */}
                                    <div className="input-container w-full ">
                                        <input type="text" id="" placeholder=" " className="input"/>
                                        <label className="label">Username or email address *</label>
                                    </div>
                                    {/* pass */}
                                    <div className="input-container w-full ">
                                        <input type="password" id="" placeholder=" " className="input"/>
                                        <label className="label">Password *</label>
                                    </div>
                                </div>
                            </form>
                            <div className="flex justify-between items-center my-7.5">
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="remember" className="w-4 h-4" />
                                <label
                                  htmlFor="remember"
                                  className="font-sans text-[14px] leading-[26px] text-[#767676]"
                                >
                                  Remember me
                                </label>
                              </div>
                              <button className="font-sans text-[14px] leading-6 text-[#222222] underline cursor-pointer">
                                Lost password?
                              </button>
                            </div>
                            <button className="w-full cursor-pointer bg-[#222222] text-white font-sans font-medium text-[14px] py-[18px] hover:bg-[#333333] transition-colors uppercase mb-6">
                              Log In
                            </button>
                            <p className="font-sans text-[14px] leading-6 text-[#767676] text-center">
                              No account yet?{" "}
                              <button className="text-[#222222] underline cursor-pointer">
                                Create Account
                              </button>
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                    <Link to="/wishlist" aria-label={`Wishlist, ${wishlistCount} items`} className="relative flex h-5 w-5 items-center justify-center">
                      <Heart size={20} strokeWidth={1.75} className="cursor-pointer transition-opacity hover:opacity-60" />
                      <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B9A16B] px-1 text-[9px] leading-none text-white">
                        {wishlistCount}
                      </span>
                    </Link>
                    {/* cart side bar */}
                    <div className="cart relative flex h-5 w-5 items-center justify-center">
                      <Button
                        btnText={
                          <>
                            <ShoppingBag
                              size={20}
                              strokeWidth={1.75}
                              className="cursor-pointer transition-opacity hover:opacity-60"
                            />
                              <span className="absolute -top-2 -right-2">
                                <span className="h-4 min-w-4 flex items-center justify-center text-center bg-[#B9A16B] rounded-full px-1">
                                  <span className="text-white font-medium font-sans text-[9px] leading-none">
                                  {cartCount}
                                </span>
                              </span>
                            </span>
                          </>
                        }
                        onClick={handleCart}
                        className="relative flex h-5 w-5 items-center justify-center border-0 bg-transparent p-0"
                        aria-label={`Shopping cart, ${cartCount} items`}
                        aria-expanded={showCart}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* small device header */}
            <div className="fixed top-0 left-0 w-full max-w-full z-99">
              <div className="lg:hidden w-full max-w-full relative bg-white p-3 sm:p-4">
                <div className="flex min-w-0 items-center justify-between gap-x-3">
                  {/* logo */}
                  <div className="logo min-w-0 shrink-0">
                    <Link
                      to={"/"}
                      aria-label="UOMO home"
                      className="cursor-pointer"
                    >
                      <Image
                        imgSrc={logo}
                        className="max-[374px]:!w-[88px]"
                        imgAlt="UOMO"
                      />
                    </Link>
                  </div>
                  {/* hamburger */}
                  <Button
                    btnText={<Menu size={20} strokeWidth={1.75} />}
                    onClick={() => {
                      handleShow();
                      setActiveMenu("main");
                    }}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-0 bg-transparent p-0 leading-none"
                    aria-label={
                      show ? "Close navigation menu" : "Open navigation menu"
                    }
                    aria-expanded={show}
                    aria-controls="mobile-side-drawer"
                  />
                </div>
              </div>

              {/* drawer backdrop */}
              <div
                onClick={closeDrawer}
                aria-hidden="true"
                className={`lg:hidden fixed inset-0 z-[110] bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
                  show
                    ? "visible opacity-100 pointer-events-auto"
                    : "invisible opacity-0 pointer-events-none"
                }`}
              />

              {/* side drawer */}
              <aside
                id="mobile-side-drawer"
                ref={mobileNavRef}
                inert={!show}
                aria-hidden={!show}
                aria-label="Mobile navigation"
                className={`lg:hidden fixed top-0 right-0 bottom-0 z-[120] flex h-dvh w-[85vw] max-w-[320px] flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-300 ease-out ${
                  show ? "translate-x-0" : "translate-x-full"
                }`}
              >
                {/* drawer header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E6E1D8] px-5 py-4">
                  <Link
                    to="/"
                    onClick={closeDrawer}
                    aria-label="UOMO home"
                    className="min-w-0 cursor-pointer"
                  >
                    <Image
                      imgSrc={logo}
                      className="h-6 w-auto object-contain sm:h-7"
                      imgAlt="UOMO"
                    />
                  </Link>
                  <Button
                    btnText={<X size={20} strokeWidth={1.75} />}
                    onClick={closeDrawer}
                    className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2]"
                    aria-label="Close navigation menu"
                  />
                </div>

                {/* quick actions */}
                <div className="shrink-0 px-5 pt-4">
                  <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F7F5F2] p-2">
                    <Button
                      btnText={<Search size={19} strokeWidth={1.75} />}
                      onClick={toggleDrawerSearch}
                      className="flex min-h-[44px] min-w-[44px] w-full items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-white"
                      aria-label="Toggle product search"
                      aria-expanded={drawerSearchOpen}
                    />
                    <Link
                      to={user ? "/profile" : "/login"}
                      onClick={closeDrawer}
                      aria-label="Account"
                      className="flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-center rounded-lg text-[#171512] transition-colors duration-200 hover:bg-white"
                    >
                      <UserRound size={19} strokeWidth={1.75} />
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={closeDrawer}
                      aria-label={`Wishlist, ${wishlistCount} items`}
                      className="flex min-h-[44px] min-w-[44px] w-full cursor-pointer items-center justify-center rounded-lg text-[#171512] transition-colors duration-200 hover:bg-white"
                    >
                      <span className="relative inline-flex items-center justify-center">
                        <Heart size={19} strokeWidth={1.75} />
                        <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C32929] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                          {wishlistCount}
                        </span>
                      </span>
                    </Link>
                    <Button
                      btnText={
                        <span className="relative inline-flex items-center justify-center">
                          <ShoppingBag size={19} strokeWidth={1.75} />
                          <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C32929] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                            {cartCount}
                          </span>
                        </span>
                      }
                      onClick={openCartFromMobileMenu}
                      className="flex min-h-[44px] min-w-[44px] w-full items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-white"
                      aria-label={`Shopping cart, ${cartCount} items`}
                      aria-expanded={showCart}
                    />
                  </div>
                </div>

                {/* inline search */}
                {drawerSearchOpen && (
                  <div className="shrink-0 px-5 pt-3">
                    <form
                      onSubmit={submitSearch}
                      className="flex min-w-0 items-center gap-2 rounded-xl border border-[#E6E1D8] bg-[#F7F5F2] px-3 py-2"
                    >
                      <input
                        autoFocus
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        type="text"
                        placeholder="SEARCH PRODUCTS"
                        aria-label="Search products"
                        className="min-w-0 flex-1 bg-transparent py-1 font-sans text-[12px] text-[#171512] outline-none placeholder:text-[#8A8178] [&::-webkit-search-cancel-button]:hidden"
                      />
                      <Button
                        type="submit"
                        btnText={<ArrowRight size={16} strokeWidth={1.75} />}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-0 bg-[#171512] p-0 text-white transition-colors duration-200 hover:bg-[#C32929]"
                        aria-label="Submit search"
                      />
                      <Button
                        btnText={<X size={16} strokeWidth={1.75} />}
                        onClick={handleDrawerSearchClear}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-white"
                        aria-label={
                          searchQuery.trim()
                            ? "Clear search"
                            : "Close search"
                        }
                      />
                    </form>
                    {normalizedSearch && (
                      <div className="mt-2 max-h-60 overflow-y-auto divide-y divide-[#E6E1D8] rounded-xl border border-[#E6E1D8] bg-white">
                        {drawerSearchResults.length > 0 ? (
                          drawerSearchResults.map((product) => {
                            const productImage =
                              product.images?.[0] || product.thumbnail;

                            return (
                              <Button
                                key={product.id}
                                btnText={
                                  <span className="flex w-full min-w-0 items-center gap-3 text-left">
                                    <Image
                                      imgSrc={productImage}
                                      imgAlt={product.title}
                                      className="h-10 w-10 shrink-0 rounded-md object-cover"
                                    />
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate font-sans text-[12px] font-medium text-[#171512]">
                                        {product.title}
                                      </span>
                                      <span className="mt-0.5 block font-sans text-[11px] font-medium text-[#C32929]">
                                        {`$${Number(
                                          product.offerPrice ??
                                            product.price ??
                                            0,
                                        ).toFixed(2)}`}
                                      </span>
                                    </span>
                                  </span>
                                }
                                onClick={() =>
                                  selectDrawerSearchProduct(product)
                                }
                                className="flex w-full items-center border-0 bg-transparent px-3 py-2.5 transition-colors duration-200 hover:bg-[#F7F5F2]"
                              />
                            );
                          })
                        ) : (
                          <p className="px-3 py-4 text-center font-sans text-[12px] text-[#8A8178]">
                            No products found
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* scrollable navigation */}
                <nav className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                  <ul className="flex flex-col">
                    <li className="border-b border-[#EFEAE2]">
                      <Link
                        to="/"
                        onClick={closeDrawer}
                        className="flex w-full cursor-pointer items-center justify-between py-4 font-sans text-[13px] font-medium uppercase tracking-[0.14em] text-[#171512] transition-colors duration-200 hover:text-[#C32929]"
                      >
                        HOME
                        <MdKeyboardArrowRight
                          size={18}
                          className="text-[#B4ADA3]"
                        />
                      </Link>
                    </li>
                    <li className="border-b border-[#EFEAE2]">
                      <Link
                        to="/shop"
                        onClick={closeDrawer}
                        className="flex w-full cursor-pointer items-center justify-between py-4 font-sans text-[13px] font-medium uppercase tracking-[0.14em] text-[#171512] transition-colors duration-200 hover:text-[#C32929]"
                      >
                        SHOP
                        <MdKeyboardArrowRight
                          size={18}
                          className="text-[#B4ADA3]"
                        />
                      </Link>
                    </li>
                    <li className="border-b border-[#EFEAE2]">
                      <Link
                        to="/blog"
                        onClick={closeDrawer}
                        className="flex w-full cursor-pointer items-center justify-between py-4 font-sans text-[13px] font-medium uppercase tracking-[0.14em] text-[#171512] transition-colors duration-200 hover:text-[#C32929]"
                      >
                        JOURNAL
                        <MdKeyboardArrowRight
                          size={18}
                          className="text-[#B4ADA3]"
                        />
                      </Link>
                    </li>
                    <li className="border-b border-[#EFEAE2]">
                      <Button
                        btnText={
                          <span className="flex w-full items-center justify-between">
                            PAGES
                            <MdKeyboardArrowRight
                              size={18}
                              className={`text-[#B4ADA3] transition-transform duration-200 ${
                                activeMenu === "pages" ? "rotate-90" : ""
                              }`}
                            />
                          </span>
                        }
                        onClick={() =>
                          setActiveMenu((current) =>
                            current === "pages" ? "main" : "pages",
                          )
                        }
                        className="flex w-full items-center justify-between py-4 text-left font-sans text-[13px] font-medium uppercase tracking-[0.14em] text-[#171512] transition-colors duration-200 hover:text-[#C32929]"
                        aria-expanded={activeMenu === "pages"}
                        aria-controls="mobile-pages-menu"
                      />
                      {activeMenu === "pages" && (
                        <ul
                          id="mobile-pages-menu"
                          className="mb-3 ml-1 flex flex-col gap-y-1 border-l border-[#E6E1D8] pl-4"
                        >
                          <li>
                            <Link
                              to="/about"
                              onClick={closeDrawer}
                              className="block cursor-pointer py-2 font-sans text-[12px] font-normal tracking-[0.04em] text-[#4A443D] transition-colors duration-200 hover:text-[#C32929]"
                            >
                              About Us
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/locator"
                              onClick={closeDrawer}
                              className="block cursor-pointer py-2 font-sans text-[12px] font-normal tracking-[0.04em] text-[#4A443D] transition-colors duration-200 hover:text-[#C32929]"
                            >
                              Store Locator
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/tracking"
                              onClick={closeDrawer}
                              className="block cursor-pointer py-2 font-sans text-[12px] font-normal tracking-[0.04em] text-[#4A443D] transition-colors duration-200 hover:text-[#C32929]"
                            >
                              Order Tracking
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/faq"
                              onClick={closeDrawer}
                              className="block cursor-pointer py-2 font-sans text-[12px] font-normal tracking-[0.04em] text-[#4A443D] transition-colors duration-200 hover:text-[#C32929]"
                            >
                              FAQ &amp; Shipping
                            </Link>
                          </li>
                          <li>
                            <Link
                              to="/terms"
                              onClick={closeDrawer}
                              className="block cursor-pointer py-2 font-sans text-[12px] font-normal tracking-[0.04em] text-[#4A443D] transition-colors duration-200 hover:text-[#C32929]"
                            >
                              Terms &amp; Conditions
                            </Link>
                          </li>
                        </ul>
                      )}
                    </li>
                    <li className="border-b border-[#EFEAE2]">
                      <Link
                        to="/contact"
                        onClick={closeDrawer}
                        className="flex w-full cursor-pointer items-center justify-between py-4 font-sans text-[13px] font-medium uppercase tracking-[0.14em] text-[#171512] transition-colors duration-200 hover:text-[#C32929]"
                      >
                        CONTACT
                        <MdKeyboardArrowRight
                          size={18}
                          className="text-[#B4ADA3]"
                        />
                      </Link>
                    </li>
                  </ul>
                </nav>

                {/* drawer footer */}
                <div className="shrink-0 border-t border-[#E6E1D8] px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[#171512]">
                    <Button
                      btnText={<FaFacebookF size={15} />}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2] hover:text-[#C32929]"
                      aria-label="Facebook"
                    />
                    <Button
                      btnText={<FaTwitter size={15} />}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2] hover:text-[#C32929]"
                      aria-label="Twitter"
                    />
                    <Button
                      btnText={<FaInstagram size={15} />}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2] hover:text-[#C32929]"
                      aria-label="Instagram"
                    />
                    <Button
                      btnText={<FaYoutube size={15} />}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2] hover:text-[#C32929]"
                      aria-label="YouTube"
                    />
                    <Button
                      btnText={<FaPinterest size={15} />}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#171512] transition-colors duration-200 hover:bg-[#F7F5F2] hover:text-[#C32929]"
                      aria-label="Pinterest"
                    />
                  </div>
                </div>
              </aside>
              {showSearch && (
                <div
                  ref={mobileSearchRef}
                  className="lg:hidden fixed top-14 sm:top-16 left-0 z-[1000] w-full max-w-full max-h-[calc(100dvh-3.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-x-hidden overflow-y-auto bg-white border-y border-[#E4E4E4] px-4 py-5 shadow-md"
                >
                  <form onSubmit={submitSearch} className="flex items-center">
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      type="search"
                      placeholder="SEARCH PRODUCTS"
                      aria-label="Search products"
                      className="min-w-0 w-full border-b border-[#767676] py-2 text-sm font-sans outline-none"
                    />
                    <Button
                      type="submit"
                      btnText={<Search size={20} strokeWidth={1.75} />}
                      className="ml-3 border-0 bg-transparent p-0"
                      aria-label="Submit search"
                    />
                    <Button
                      btnText={<X size={20} strokeWidth={1.75} />}
                      onClick={() => setShowSearch(false)}
                      className="ml-3 border-0 bg-transparent p-0"
                      aria-label="Close search"
                    />
                  </form>
                  {searchResults.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 pt-4">
                      {searchResults.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          productId={product.id}
                          productImg={product.thumbnail}
                          productType={product.category}
                          productTitle={product.title}
                          productPrice={product.price}
                          offerPrice={product.offerPrice}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Container>
        </div>
      </header>
      <CartDrawer open={showCart} onClose={() => setShowCart(false)} />
    </>
  );
};

export default Header;
