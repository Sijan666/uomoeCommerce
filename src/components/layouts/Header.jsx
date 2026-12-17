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

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    setShowSearch(false);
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
              <div className="lg:hidden w-full max-w-full relative bg-white p-3 sm:p-4 lg:p-0">
                <div className="flex min-w-0 justify-between items-center gap-x-3">
                  {/* logo */}
                  <div className="logo min-w-0 shrink-0">
                    <Link to={"/"} aria-label="UOMO home">
                      <Image
                        imgSrc={logo}
                        className="max-[374px]:!w-[88px]"
                        imgAlt="UOMO"
                      />
                    </Link>
                  </div>
                  <div className="nav shrink-0">
                    <Button
                      btnText={<Menu size={20} strokeWidth={1.75} />}
                      onClick={() => {
                        handleShow();
                        setActiveMenu("main");
                      }}
                      className="flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 leading-none lg:hidden"
                      aria-label={
                        show ? "Close navigation menu" : "Open navigation menu"
                      }
                      aria-expanded={show}
                    />
                    <nav
                      ref={mobileNavRef}
                      inert={!show}
                      aria-hidden={!show}
                      className={`fixed inset-0 z-[110] flex w-full max-w-full flex-col overflow-x-hidden overflow-y-auto bg-white px-4 py-4 transition-[opacity,visibility] duration-300 ease-in-out sm:px-5 sm:py-5 ${show ? "visible opacity-100 pointer-events-auto" : "invisible opacity-0 pointer-events-none"}`}
                    >
                      {/* drawer header */}
                      <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E4] pb-4">
                        <Link
                          to="/"
                          onClick={() => setShow(false)}
                          aria-label="UOMO home"
                          className="min-w-0"
                        >
                          <Image
                            imgSrc={logo}
                            className="h-6 w-auto object-contain sm:h-7"
                            imgAlt="UOMO"
                          />
                        </Link>
                        <Button
                          btnText={<X size={20} strokeWidth={1.75} />}
                          onClick={() => {
                            setShow(false);
                            setActiveMenu("main");
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#222222] transition-colors duration-200 hover:bg-[#F7F5F2]"
                          aria-label="Close navigation menu"
                        />
                      </div>

                      {/* quick actions */}
                      <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl border border-[#E4E4E4] bg-[#F7F5F2] p-2">
                        <Button
                          btnText={<Search size={19} strokeWidth={1.75} />}
                          onClick={handleSearch}
                          className="relative flex h-10 w-full items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[#222222] transition-colors duration-200 hover:bg-white"
                          aria-label="Open product search"
                          aria-expanded={showSearch}
                        />
                        <Link
                          to={user ? "/profile" : "/login"}
                          onClick={() => setShow(false)}
                          aria-label="Account"
                          className="relative flex h-10 w-full items-center justify-center rounded-lg text-[#222222] transition-colors duration-200 hover:bg-white"
                        >
                          <UserRound size={19} strokeWidth={1.75} />
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setShow(false)}
                          aria-label={`Wishlist, ${wishlistCount} items`}
                          className="relative flex h-10 w-full items-center justify-center rounded-lg text-[#222222] transition-colors duration-200 hover:bg-white"
                        >
                          <Heart size={19} strokeWidth={1.75} />
                          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B9A16B] px-1 text-[9px] leading-none text-white">
                            {wishlistCount}
                          </span>
                        </Link>
                        <Button
                          btnText={
                            <>
                              <ShoppingBag size={19} strokeWidth={1.75} />
                              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B9A16B] px-1 text-[9px] leading-none text-white">
                                {cartCount}
                              </span>
                            </>
                          }
                          onClick={handleCart}
                          className="relative flex h-10 w-full items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[#222222] transition-colors duration-200 hover:bg-white"
                          aria-label={`Shopping cart, ${cartCount} items`}
                          aria-expanded={showCart}
                        />
                      </div>

                      {/* main menu */}
                      <ul className="mt-5 flex flex-col gap-y-5 border-b border-[#E4E4E4] pb-5">
                        <li className="font-sans font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                          <Link
                            to="/"
                            onClick={() => setShow(false)}
                            className="flex w-full justify-between items-center"
                          >
                            HOME
                          </Link>
                        </li>
                        <li className="font-sans font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                          <Link
                            to="/shop"
                            onClick={() => setShow(false)}
                            className="flex w-full items-center"
                          >
                            SHOP
                          </Link>
                        </li>
                        <li className="font-sans font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                          <Link
                            to="/blog"
                            onClick={() => setShow(false)}
                            className="flex w-full justify-between items-center"
                          >
                            JOURNAL
                          </Link>
                        </li>
                        <li className="font-sans font-medium text-[14px] beforeAfterBlack flex justify-between items-center">
                          <Button
                            btnText={
                              <>
                                PAGES
                                <MdKeyboardArrowRight
                                  size={18}
                                  className={
                                    activeMenu === "pages"
                                      ? "rotate-90 transition-transform"
                                      : "transition-transform"
                                  }
                                />
                              </>
                            }
                            onClick={() =>
                              setActiveMenu((current) =>
                                current === "pages" ? "main" : "pages",
                              )
                            }
                            className="flex w-full items-center justify-between border-0 bg-transparent p-0 text-left"
                            aria-expanded={activeMenu === "pages"}
                          />
                        </li>
                        {activeMenu === "pages" && (
                          <li>
                            <ul className="flex flex-col gap-y-4 border-l border-[#E4E4E4] pl-4">
                              <li className="font-sans font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/about" onClick={() => setShow(false)}>
                                  About Us
                                </Link>
                              </li>
                              <li className="font-sans font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/locator" onClick={() => setShow(false)}>
                                  Store Locator
                                </Link>
                              </li>
                              <li className="font-sans font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/tracking" onClick={() => setShow(false)}>
                                  Order Tracking
                                </Link>
                              </li>
                              <li className="font-sans font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/faq" onClick={() => setShow(false)}>
                                  FAQ &amp; Shipping
                                </Link>
                              </li>
                              <li className="font-sans font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/terms" onClick={() => setShow(false)}>
                                  Terms &amp; Conditions
                                </Link>
                              </li>
                            </ul>
                          </li>
                        )}
                        <li className="font-sans font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                          <Link
                            to="/contact"
                            onClick={() => setShow(false)}
                            className="flex w-full justify-between items-center"
                          >
                            CONTACT
                          </Link>
                        </li>
                      </ul>

                      {/* social links */}
                      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[#222222]">
                        <FaFacebookF size={15} className="cursor-pointer" />
                        <FaTwitter size={15} className="cursor-pointer" />
                        <FaInstagram size={15} className="cursor-pointer" />
                        <FaYoutube size={15} className="cursor-pointer" />
                        <FaPinterest size={15} className="cursor-pointer" />
                      </div>
                    </nav>
                  </div>
                </div>
              </div>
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
