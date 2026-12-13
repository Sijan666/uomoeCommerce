import Container from "../Container";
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
import { IoIosArrowDown, IoMdClose } from "react-icons/io";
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
import ProductforTrendy from "../ProductforTrendy";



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
    cart,
    cartCount,
    wishlistCount,
    subtotal,
    total,
    shipping,
    setShipping,
    changeQuantity,
    removeFromCart,
    applyCoupon,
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
  const [couponCode, setCouponCode] = useState("");
  const money = (value) => `$${Number(value).toFixed(2)}`;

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
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to={"/"}>HOME</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to="/shop">SHOP</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to="/blog" aria-current={location.pathname === "/blog" ? "page" : undefined}>JOURNAL</Link>
                      </li>
                      <div
                        className="pages relative"
                        onMouseEnter={() => setShowPage(true)}
                        onMouseLeave={() => setShowPage(false)}
                      >
                        <li
                          className="font-Jost font-medium text-[14px] beforeAfterBlack relative"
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
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  About Us
                                </Link>
                                <Link
                                  to="/lookbook"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Lookbook
                                </Link>
                                <Link
                                  to="/locator"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Store Locator
                                </Link>
                                <Link
                                  to="/tracking"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Order Tracking
                                </Link>
                                <Link
                                  to="/shipping"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  FAQ &amp; Shipping
                                </Link>
                                <Link
                                  to="/terms"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Terms &amp; Conditions
                                </Link>
                              </div>
                            </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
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
                        className={`absolute md:top-30 lg:top-19 left-0 p-10 w-full bg-white z-99 border-t border-b border-[#E4E4E4] transition-all duration-300 ease-in-out ${showSearch ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none"}`}
                      >
                        <Container>
                          <div className="my-15">
                            <h4 className="text-sm font-medium font-Jost text-[#767676]">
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
                                className="py-2.5 border-b-2 border-[#767676] outline-none w-full text-sm font-medium font-Jost text-[#767676]"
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
                                  <ProductforTrendy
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
                              <h4 className="text-sm font-medium font-Jost text-[#767676]">
                                QUICKLINKS
                              </h4>
                              <ul className="flex flex-col gap-[9px] text-sm text-[#222222] font-Jost">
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
                      <Link to={user ? "/dashboard" : "/login"} aria-label="Account">
                        <UserRound size={20} strokeWidth={1.75} className="cursor-pointer transition-opacity hover:opacity-60" />
                      </Link>
                      {showLogin && (
                        <>
                          <div
                            onClick={() => setShowLogin(false)}
                            className="fixed inset-0 bg-black/30 z-999"
                          />
                          <div className="fixed top-0 right-0 h-full w-[420px] bg-white px-10 py-[33px] shadow-lg z-1000 overflow-y-auto animate-slideIn">
                            <div className="flex justify-between items-center mb-[31px]">
                              <h2 className="font-Jost font-medium text-[16px] text-[#222222] uppercase">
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
                                  className="font-Jost text-[14px] leading-[26px] text-[#767676]"
                                >
                                  Remember me
                                </label>
                              </div>
                              <button className="font-Jost text-[14px] leading-6 text-[#222222] underline cursor-pointer">
                                Lost password?
                              </button>
                            </div>
                            <button className="w-full cursor-pointer bg-[#222222] text-white font-Jost font-medium text-[14px] py-[18px] hover:bg-[#333333] transition-colors uppercase mb-6">
                              Log In
                            </button>
                            <p className="font-Jost text-[14px] leading-6 text-[#767676] text-center">
                              No account yet?{" "}
                              <button className="text-[#222222] underline cursor-pointer">
                                Create Account
                              </button>
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                    <Link to="/dashboard" aria-label={`Wishlist, ${wishlistCount} items`} className="relative flex h-5 w-5 items-center justify-center">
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
                                  <span className="text-white font-medium font-Jost text-[9px] leading-none">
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
                      {showCart && (
                        <>
                          <div
                            onClick={() => setShowCart(false)}
                            className="fixed inset-0 bg-black/30 z-999"
                          />
                          <div className="fixed top-0 right-0 h-full w-[420px] bg-[#FAF9F8] px-10 py-[33px] shadow-lg z-1000 overflow-y-auto animate-slideIn">
                            <div className="flex justify-between items-center mb-14 ">
                              <h2 className="font-Jost font-medium text-[16px] text-[#222222] uppercase">
                                SHOPPING BAG ( {cartCount} )
                              </h2>
                              <Button
                                btnText={<X size={20} strokeWidth={1.75} />}
                                onClick={() => setShowCart(false)}
                                className="border-0 bg-transparent p-0"
                                aria-label="Close cart"
                              />
                            </div>
                            <div className="flex flex-col gap-y-5 pb-[155px] border-b border-[#E4E4E4]">
                              {cart.length ? cart.map((item) => <div key={`${item.id}-${item.size}-${item.color}`} className="pb-5 border-b border-[#E4E4E4]"><div className="flex justify-between"><div className="flex gap-x-5"><Image imgSrc={item.image} imgAlt={item.title}/><div><h4 className="text-base font-Jost text-[#222222] pb-0.5">{item.title}</h4><p className="text-sm font-Jost text-[#767676]">Color: {item.color}</p><p className="text-sm font-Jost text-[#767676]">Size: {item.size}</p><div className="flex gap-x-2.5 items-center mt-2"><Button btnText="-" onClick={() => changeQuantity(item.id,-1,item.size,item.color)} className="text-sm font-Jost text-[#767676] cursor-pointer"/><p className="text-sm font-Jost text-[#767676]">{item.quantity}</p><Button btnText="+" onClick={() => changeQuantity(item.id,1,item.size,item.color)} className="text-sm font-Jost text-[#767676] cursor-pointer"/></div></div></div><div className="flex flex-col justify-between items-end"><Button btnText={<IoMdClose size={20}/>} onClick={() => removeFromCart(item.id,item.size,item.color)} className="cursor-pointer"/><h4 className="text-[18px] font-Jost text-[#222222]">{money(item.price*item.quantity)}</h4></div></div></div>) : <p className="py-6 text-sm font-Jost text-[#767676]">Your cart is empty.</p>}
                            </div>
                            <div className="mt-4 flex flex-col gap-y-5">
                              <div className="flex justify-between">
                                <h4 className="text-sm font-Jost font-medium text-[#222222]">SUBTOTAL:</h4>
                                <h4 className="text-sm font-Jost font-medium text-[#222222]">{money(subtotal)}</h4>
                              </div>
                              <div className="flex"><input value={couponCode} onChange={(event)=>setCouponCode(event.target.value)} placeholder="Coupon Code" className="w-full px-2 text-sm font-Jost"/><Button btnText="APPLY" onClick={()=>applyCoupon(couponCode)} className="text-xs font-Jost" /></div>
                              <div className="flex gap-x-3 text-xs font-Jost">{['Free','Flat Rate','Local Pickup'].map((method)=><label key={method}><input type="radio" name="drawer-shipping" checked={shipping===method} onChange={()=>setShipping(method)}/>{method}</label>)}</div>
                              <p className="text-sm font-Jost">TOTAL: {money(total)}</p>
                              <Link to="/cart" onClick={() => setShowCart(false)}><Button btnText={'View Cart'} className={'uppercase text-sm font-Jost font-medium hover:text-[#222222] text-white bg-[#222222] hover:bg-[#E4E4E4] pt-[22px] pb-3.5'} /></Link>
                            <Link to={'/shipping'} onClick={() => setShowCart(false)}><Button btnText={'Checkout'} className={'uppercase text-sm font-Jost font-medium hover:text-[#222222] text-white bg-[#222222] hover:bg-[#E4E4E4] pt-[22px] pb-3.5'} /></Link>
                          </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* small device header */}
            <div className="fixed top-0 left-0 w-full z-99">
              <div className="lg:hidden w-full relative bg-white p-4 max-[374px]:px-3 lg:p-0">
                <div className="flex justify-between items-center gap-x-2 max-[374px]:gap-x-1">
                  <div className="nav order-2 lg:order-none">
                    <Button
                      btnText={
                        show ? (
                          <X size={20} strokeWidth={1.75} />
                        ) : (
                          <Menu size={20} strokeWidth={1.75} />
                        )
                      }
                      onClick={() => {
                        handleShow();
                        setActiveMenu("main");
                      }}
                      className="border-0 bg-transparent p-0 leading-none lg:hidden"
                      aria-label={
                        show ? "Close navigation menu" : "Open navigation menu"
                      }
                      aria-expanded={show}
                    />
                    {show && (
                      <div
                        onClick={() => setShow(false)}
                        className="fixed inset-0 top-14 bg-black/30 z-40"
                        aria-hidden="true"
                      />
                    )}
                    <nav
                      ref={mobileNavRef}
                      className={`fixed top-14 left-0 w-full max-w-[320px] h-[calc(100dvh-3.5rem)] overflow-x-hidden overflow-y-auto z-50 py-5 bg-white origin-top transition-all duration-300 ease-in-out ${show ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-5 pointer-events-none"} px-3.5`}
                    >
                      {/* Search Bar */}
                      <form
                        onSubmit={submitSearch}
                        className="flex justify-between items-center relative mt-2"
                      >
                        <input
                          type="text"
                          placeholder="Search products..."
                          value={searchQuery}
                          onChange={(event) => setSearchQuery(event.target.value)}
                          className="pt-2.5 pb-2 px-3.5 border border-[#E4E4E4] w-full mx-auto outline-none text-[14px]"
                        />
                        <Button
                          type="submit"
                          btnText={
                            <Search
                              size={20}
                              strokeWidth={1.75}
                              className="absolute top-3 right-4 text-[#222222]"
                            />
                          }
                          className="border-0 bg-transparent p-0"
                          aria-label="Search products"
                        />
                      </form>
                      {searchResults.length > 0 && (
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          {searchResults.map((product) => (
                            <ProductforTrendy key={product.id} product={product} productId={product.id} productImg={product.thumbnail} productType={product.category} productTitle={product.title} productPrice={product.price} offerPrice={product.offerPrice} />
                          ))}
                        </div>
                      )}
                      <div className="pb-[293px] border-b border-[#E4E4E4]">
                        {/* main menu */}
                        <ul className="flex flex-col gap-y-5 mt-4">
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link
                                to="/"
                                onClick={() => setShow(false)}
                                className="flex w-full justify-between items-center"
                              >
                                HOME
                              </Link>
                            </li>
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link
                                to="/shop"
                                onClick={() => setShow(false)}
                                className="flex w-full items-center"
                              >
                                SHOP
                              </Link>
                            </li>
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link to="/blog" onClick={() => setShow(false)} className="flex w-full justify-between items-center">
                                JOURNAL
                              </Link>
                            </li>
                            <li
                              className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center"
                            >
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
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link
                                to="/contact"
                                onClick={() => setShow(false)}
                                className="flex w-full justify-between items-center"
                              >
                                CONTACT
                              </Link>
                            </li>
                          </ul>
                        {/* pages sub menu */}
                        {activeMenu === "pages" && (
                          <div className="mt-4">
                            <ul className="flex flex-col gap-y-4">
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/about">About Us</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/lookbook" onClick={() => setShow(false)}>Lookbook</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/locator">Store Locator</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/tracking">Order Tracking</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/shipping">FAQ &amp; Shipping</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/terms">Terms &amp; Conditions</Link>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                      {/* icons */}
                      <div className=" mt-7.5">
                        <Link
                          to={user ? "/dashboard" : "/login"}
                          className="text-sm font-Jost font-bold text-[#222222] flex gap-x-[13px] items-center"
                        >
                          <UserRound size={16} strokeWidth={1.75} /> MY ACCOUNT
                        </Link>
                      </div>
                      <div className="mt-5 flex flex-col gap-y-4 border-b border-[#E4E4E4] pb-5">
                        <Link
                          to="/dashboard"
                          onClick={() => setShow(false)}
                          className="flex items-center justify-between text-sm font-Jost font-medium text-[#222222]"
                        >
                          WISHLIST
                          <span className="rounded-full bg-[#B9A16B] px-2 py-0.5 text-[10px] text-white">
                            {wishlistCount}
                          </span>
                        </Link>
                        <Button
                          btnText={
                            <span className="flex w-full items-center justify-between text-sm font-Jost font-medium text-[#222222]">
                              SHOPPING CART
                              <span className="rounded-full bg-[#B9A16B] px-2 py-0.5 text-[10px] text-white">
                                {cartCount}
                              </span>
                            </span>
                          }
                          onClick={handleCart}
                          className="w-full border-0 bg-transparent p-0 text-left"
                          aria-label={`Open shopping cart, ${cartCount} items`}
                        />
                      </div>
                      <div className="mt-5 flex gap-x-[27px] items-center">
                        <p className="text-sm font-Jost text-[#767676]">
                          Language
                        </p>
                        <div className="flex items-center gap-x-4 cursor-pointer">
                          <h4 className="text-[13px] font-Jost text-[#222222]">
                            United Kingdom | English
                          </h4>
                          <IoIosArrowDown size={14} />
                        </div>
                      </div>
                      <div className="mt-4 flex gap-x-[31px] items-center">
                        <p className="text-sm font-Jost text-[#767676]">
                          Currency
                        </p>
                        <div className="flex items-center gap-x-4 cursor-pointer">
                          <h4 className="text-[13px] font-Jost text-[#222222]">
                            $ USD
                          </h4>
                          <IoIosArrowDown size={14} />
                        </div>
                      </div>
                      <div className="mt-8 flex items-center gap-x-8 text-[#222222]">
                        <FaFacebookF size={15} className="cursor-pointer" />
                        <FaTwitter size={15} className="cursor-pointer" />
                        <FaInstagram size={15} className="cursor-pointer" />
                        <FaYoutube size={15} className="cursor-pointer" />
                        <FaPinterest size={15} className="cursor-pointer" />
                      </div>
                    </nav>
                  </div>
                  {/* logo */}
                  <div className="logo order-1 lg:order-none">
                    <Link to={"/"}>
                      <Image
                        imgSrc={logo}
                        className="max-[374px]:!w-[88px]"
                        imgAlt="UOMO"
                      />
                    </Link>
                  </div>
                  <div className="flex items-center gap-x-5 max-[374px]:gap-x-2 lg:hidden">
                    <div
                      ref={mobileSearchRef}
                      className="hidden"
                    >
                      <Button
                        btnText={
                          <Search
                            size={20}
                            strokeWidth={1.75}
                            className="max-[374px]:scale-90 transition-opacity hover:opacity-60"
                          />
                        }
                        onClick={handleSearch}
                        className="hidden border-0 bg-transparent p-0 leading-none"
                        aria-label="Open product search"
                        aria-expanded={showSearch}
                      />
                      {showSearch && (
                        <div className="fixed top-14 left-0 z-[1000] w-screen max-w-[320px] min-[321px]:max-w-full max-h-[calc(100dvh-3.5rem)] overflow-x-hidden overflow-y-auto bg-white border-y border-[#E4E4E4] px-4 py-5 shadow-md">
                          <form onSubmit={submitSearch} className="flex items-center">
                            <input
                              autoFocus
                              value={searchQuery}
                              onChange={(event) =>
                                setSearchQuery(event.target.value)
                              }
                              type="search"
                              placeholder="SEARCH PRODUCTS"
                              aria-label="Search products"
                              className="min-w-0 w-full border-b border-[#767676] py-2 text-sm font-Jost outline-none"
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
                                <ProductforTrendy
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
                    <Link
                      to={user ? "/dashboard" : "/login"}
                      aria-label="Account"
                      className="hidden h-8 w-8 items-center justify-center leading-none"
                    >
                      <UserRound size={20} strokeWidth={1.75} className="max-[374px]:scale-90 transition-opacity hover:opacity-60" />
                    </Link>
                    <Link
                      to="/dashboard"
                      aria-label={`Wishlist, ${wishlistCount} items`}
                      className="hidden relative h-8 w-8 items-center justify-center"
                    >
                      <Heart
                        size={20}
                        strokeWidth={1.75}
                        className="cursor-pointer max-[374px]:scale-90 transition-opacity hover:opacity-60"
                      />
                      <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B9A16B] px-1 text-[9px] leading-none text-white">
                        {wishlistCount}
                      </span>
                    </Link>
                    {/* Cart Icon */}
                    <div className="relative">
                      <Button
                        btnText={
                          <>
                            <ShoppingBag
                              size={20}
                              strokeWidth={1.75}
                              className="cursor-pointer max-[374px]:scale-90 transition-opacity hover:opacity-60"
                            />
                            <span className="absolute -top-2 -right-2">
                              <span className="h-4 min-w-4 flex justify-center items-center bg-[#B9A16B] rounded-full px-1">
                                <span className="text-white font-medium font-Jost text-[9px] leading-none">
                                  {cartCount}
                                </span>
                              </span>
                            </span>
                          </>
                        }
                        onClick={handleCart}
                        className="hidden relative h-8 w-8 items-center justify-center border-0 bg-transparent p-0"
                        aria-label={`Shopping cart, ${cartCount} items`}
                        aria-expanded={showCart}
                      />
                      {showCart && (
                      <>
                        {/* Overlay */}
                        <div
                          onClick={() => setShowCart(false)}
                          className="fixed inset-0 bg-black/30 z-999"
                        />
                        <div className="fixed top-0 right-0 h-full w-screen max-w-[320px] min-[321px]:max-w-[420px] bg-[#FAF9F8] px-4 min-[360px]:px-5 sm:px-10 py-6 sm:py-[33px] shadow-lg z-1000 overflow-x-hidden overflow-y-auto animate-slideIn">
                          {/* Header */}
                          <div className="flex justify-between items-center mb-8 sm:mb-14">
                            <h2 className="font-Jost font-medium text-[16px] text-[#222222] uppercase">
                              SHOPPING BAG ( {cartCount} )
                            </h2>
                            <Button
                              btnText={<X size={20} strokeWidth={1.75} />}
                              onClick={() => setShowCart(false)}
                              className="border-0 bg-transparent p-0"
                              aria-label="Close cart"
                            />
                          </div>
                          <div className="flex flex-col gap-y-5 pb-[100px] sm:pb-[155px] border-b border-[#E4E4E4]">{cart.length ? cart.map((item) => <div key={`${item.id}-${item.size}-${item.color}`} className="pb-5 border-b border-[#E4E4E4]"><div className="flex justify-between"><div className="flex gap-x-3 sm:gap-x-5"><Image imgSrc={item.image} imgAlt={item.title}/><div><h4 className="text-base font-Jost text-[#222222] pb-0.5">{item.title}</h4><p className="text-sm font-Jost text-[#767676]">Color: {item.color}</p><p className="text-sm font-Jost text-[#767676]">Size: {item.size}</p><div className="flex gap-x-2.5 items-center mt-2"><Button btnText="-" onClick={() => changeQuantity(item.id,-1,item.size,item.color)} className="text-sm font-Jost text-[#767676] cursor-pointer"/><p className="text-sm font-Jost text-[#767676]">{item.quantity}</p><Button btnText="+" onClick={() => changeQuantity(item.id,1,item.size,item.color)} className="text-sm font-Jost text-[#767676] cursor-pointer"/></div></div></div><div className="flex flex-col justify-between items-end"><Button btnText={<IoMdClose size={20}/>} onClick={() => removeFromCart(item.id,item.size,item.color)} className="cursor-pointer"/><h4 className="text-[18px] font-Jost text-[#222222]">{money(item.price*item.quantity)}</h4></div></div></div>) : <p className="py-6 text-sm font-Jost text-[#767676]">Your cart is empty.</p>}</div>
                          {/* Footer / Subtotal */}
                          <div className="mt-4 flex flex-col gap-y-5">
                            <div className="flex justify-between">
                              <h4 className="text-sm font-Jost font-medium text-[#222222]">SUBTOTAL:</h4>
                              <h4 className="text-sm font-Jost font-medium text-[#222222]">{money(subtotal)}</h4>
                            </div>
                            <div className="flex"><input value={couponCode} onChange={(event)=>setCouponCode(event.target.value)} placeholder="Coupon Code" className="w-full px-2 text-sm font-Jost"/><Button btnText="APPLY" onClick={()=>applyCoupon(couponCode)} className="text-xs font-Jost" /></div>
                            <div className="flex gap-x-3 text-xs font-Jost">{['Free','Flat Rate','Local Pickup'].map((method)=><label key={method}><input type="radio" name="drawer-shipping-mobile" checked={shipping===method} onChange={()=>setShipping(method)}/>{method}</label>)}</div>
                            <p className="text-sm font-Jost">TOTAL: {money(total)}</p>
                            <Link to="/cart" onClick={() => setShowCart(false)}><Button btnText={'View Cart'} className={'uppercase text-sm font-Jost font-medium hover:text-[#222222] text-white bg-[#222222] hover:bg-[#E4E4E4] pt-[18px] pb-3 sm:pt-[22px] sm:pb-3.5'} /></Link>
                            <Link to={'/shipping'} onClick={() => setShowCart(false)}><Button
                              btnText={'Checkout'} 
                              className={'uppercase text-sm font-Jost font-medium hover:text-[#222222] text-white bg-[#222222] hover:bg-[#E4E4E4] pt-[18px] pb-3 sm:pt-[22px] sm:pb-3.5'} /></Link>
                          </div>
                          
                        </div>
                      </>
                    )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </header>
    </>
  );
};

export default Header;
