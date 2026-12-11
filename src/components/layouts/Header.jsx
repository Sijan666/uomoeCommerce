import { IoSearch } from "react-icons/io5";
import Container from "../Container";
import Image from "../Image";
import logo from "/logo.png";
import {
  FaFacebookF,
  FaInstagram,
  FaPinterest,
  FaRegHeart,
  FaRegUser,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { AiOutlineShopping } from "react-icons/ai";
import { HiMiniBars3CenterLeft } from "react-icons/hi2";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { IoIosArrowDown, IoMdClose } from "react-icons/io";
import Button from "../Button";
import { useShop } from "../../context/ShopContext";
import ProductforTrendy from "../ProductforTrendy";



const Header = () => {
  const [show, setShow] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showDesktopMenu, setShowDesktopMenu] = useState(false);
  const [activeMenu, setActiveMenu] = useState("main");
  const [showPage, setShowPage] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef(null);
  const mobileNavRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);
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
          .some((value) => value.toLowerCase().includes(normalizedSearch)),
      ).slice(0, 6)
    : [];
  const [couponCode, setCouponCode] = useState("");
  const money = (value) => `$${Number(value).toFixed(2)}`;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSearch(false);
        setShowCart(false);
        setShowDesktopMenu(false);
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
    if (!showSearch) return undefined;

    const closeSearchOnOutsideClick = (event) => {
      if (!searchRef.current?.contains(event.target)) {
        setShowSearch(false);
      }
    };

    document.addEventListener("mousedown", closeSearchOnOutsideClick);
    return () =>
      document.removeEventListener("mousedown", closeSearchOnOutsideClick);
  }, [showSearch]);

  useEffect(() => {
    if (!show) return undefined;

    const closeMobileMenuOnOutsideClick = (event) => {
      const clickedOutsideNav = !mobileNavRef.current?.contains(event.target);
      const clickedOutsideToggle = !mobileMenuButtonRef.current?.contains(
        event.target,
      );

      if (clickedOutsideNav && clickedOutsideToggle) {
        setShow(false);
        setActiveMenu("main");
      }
    };

    document.addEventListener("mousedown", closeMobileMenuOnOutsideClick);
    return () =>
      document.removeEventListener("mousedown", closeMobileMenuOnOutsideClick);
  }, [show]);

  useEffect(() => {
    setShowSearch(false);
    setShowCart(false);
    setShowDesktopMenu(false);
    setShowLogin(false);
    setShow(false);
    setActiveMenu("main");
    setShowPage(false);
  }, [location.pathname, location.search]);

  const handleShow = () => {
    setShow(!show);
  };

  const handleCart = () => {
    setShowCart(!showCart);
    setShowDesktopMenu(false);
    setShowSearch(false);
    setShow(false);
    setActiveMenu("main");
  };

  const toggleDesktopMenu = () => {
    setShowDesktopMenu((current) => !current);
    setShowCart(false);
    setShowSearch(false);
    setShowLogin(false);
    setShow(false);
    setActiveMenu("main");
  };

  const handleSearch = () => {
    setShowSearch(!showSearch);
    setShowPage(false);
    setShowDesktopMenu(false);
    setShowCart(false);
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
              <div className="flex flex-col lg:flex-row gap-y-5 lg:justify-between items-center">
                {/* right side */}
                <div className="logoandNav flex flex-col lg:flex-row gap-y-5 lg:gap-x-14 items-center">
                  {/* logo */}
                  <div className="logo">
                    <Link to={"/"}>
                      <Image imgSrc={logo} />
                    </Link>
                  </div>
                  {/* navbar */}
                  <nav>
                    <ul className="flex gap-x-10  items-center mt-px">
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to={"/"}>HOME</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to="/shop">SHOP</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to="/lookbook">COLLECTION</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to="/blog">JOURNAL</Link>
                      </li>
                      <li className="font-Jost font-medium text-[14px] beforeAfterBlack">
                        <Link to={"/lookbook"}>LOOKBOOK</Link>
                      </li>
                      <div
                        className="pages"
                        onMouseEnter={() => setShowPage(true)}
                        onMouseLeave={() => setShowPage(false)}
                      >
                        <li
                          className="font-Jost font-medium text-[14px] beforeAfterBlack relative"
                        >
                          PAGES
                        </li>
                        {showPage && (
                          <div className="absolute md:top-30 lg:top-19 left-1/2 -translate-x-1/2 p-10 w-[420px] bg-white z-99 border-t border-b border-[#E4E4E4] shadow-md">
                            <div className="product">
                              <div className="grid grid-cols-2 gap-x-10 gap-y-4 mt-3">
                                <Link
                                  to="/about"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  About Us
                                </Link>
                                <Link
                                  to="/contact"
                                  className="text-sm tracking-wide text-[#222222] font-Jost hover:text-gray-500 transition-colors text-left uppercase beforeAfterBlack"
                                >
                                  Contact Us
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
                        )}
                      </div>
                    </ul>
                  </nav>
                </div>
                {/* right side */}
                <div className="icons">
                  <div className="flex gap-x-8 items-center">
                    {/* search bar */}
                    <div className="search" ref={searchRef}>
                      <Button
                        btnText={<IoSearch size={20} className="cursor-pointer" />}
                        onClick={handleSearch}
                        className="border-0 bg-transparent p-0 leading-none"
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
                                    <IoSearch
                                      size={20}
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
                    <div className="login">
                      <Link to={user ? "/dashboard" : "/login"}><FaRegUser size={20} className="cursor-pointer" /></Link>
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
                                btnText={<IoMdClose size={20} />}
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
                    <Link to="/dashboard" className="relative">
                      <FaRegHeart size={20} className="cursor-pointer" />
                      <span className="absolute -top-2 -right-2 text-[10px]">
                        {wishlistCount}
                      </span>
                    </Link>
                    {/* cart side bar */}
                    <div className="cart">
                      <Button
                        btnText={
                          <>
                            <AiOutlineShopping
                              size={20}
                              className="cursor-pointer"
                            />
                            <span className="absolute top-3 left-2">
                              <span className="h-4 w-4 flex items-center justify-center text-center bg-[#B9A16B] rounded-full">
                                <span className="text-white font-medium font-Jost text-[10px]">
                                  {cartCount}
                                </span>
                              </span>
                            </span>
                          </>
                        }
                        onClick={handleCart}
                        className="relative border-0 bg-transparent p-0"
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
                                btnText={<IoMdClose size={20} />}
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
                    <Button
                      btnText={
                        showDesktopMenu ? (
                          <IoMdClose size={20} />
                        ) : (
                          <HiMiniBars3CenterLeft size={20} />
                        )
                      }
                      onClick={toggleDesktopMenu}
                      className="relative z-[1001] border-0 bg-transparent p-0 leading-none"
                      aria-label={
                        showDesktopMenu
                          ? "Close navigation menu"
                          : "Open navigation menu"
                      }
                      aria-expanded={showDesktopMenu}
                    />
                    {showDesktopMenu && (
                      <>
                        <div
                          onClick={() => setShowDesktopMenu(false)}
                          className="fixed inset-0 bg-black/30 z-999"
                        />
                        <aside className="fixed top-0 right-0 h-full w-[420px] bg-white px-10 py-[33px] shadow-lg z-1000 overflow-y-auto animate-slideIn">
                          <div className="flex justify-between items-center mb-[31px]">
                            <h2 className="font-Jost font-medium text-[16px] text-[#222222] uppercase">
                              MENU
                            </h2>
                            <Button
                              btnText={<IoMdClose size={20} />}
                              onClick={() => setShowDesktopMenu(false)}
                              className="border-0 bg-transparent p-0"
                              aria-label="Close navigation menu"
                            />
                          </div>
                          <nav className="flex flex-col gap-y-5 font-Jost text-[14px] font-medium text-[#222222]">
                            <Link to="/">HOME</Link>
                            <Link to="/shop">SHOP</Link>
                            <Link to="/lookbook">COLLECTION</Link>
                            <Link to="/blog">JOURNAL</Link>
                            <Link to="/lookbook">LOOKBOOK</Link>
                            <div className="pt-5 border-t border-[#E4E4E4]">
                              <h3 className="mb-4 text-sm font-medium text-[#767676]">
                                PAGES
                              </h3>
                              <div className="flex flex-col gap-y-4">
                                <Link to="/about">About Us</Link>
                                <Link to="/contact">Contact Us</Link>
                                <Link to="/locator">Store Locator</Link>
                                <Link to="/tracking">Order Tracking</Link>
                                <Link to="/shipping">FAQ &amp; Shipping</Link>
                                <Link to="/terms">Terms &amp; Conditions</Link>
                              </div>
                            </div>
                          </nav>
                        </aside>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* small device header */}
            <div className="fixed top-0 left-0 w-full z-99">
              <div className="lg:hidden w-full relative bg-white p-4 lg:p-0">
                <div className="flex justify-between items-center ">
                  <div className="nav">
                    <Button
                      ref={mobileMenuButtonRef}
                      btnText={
                        show ? (
                          <IoMdClose size={20} />
                        ) : (
                          <HiMiniBars3CenterLeft size={20} />
                        )
                      }
                      onClick={() => {
                        handleShow();
                        setActiveMenu("main");
                      }}
                      className="border-0 bg-transparent p-0 leading-none"
                      aria-label={
                        show ? "Close navigation menu" : "Open navigation menu"
                      }
                      aria-expanded={show}
                    />
                    <nav
                      ref={mobileNavRef}
                      className={`absolute top-12 left-0 w-full min-h-screen z-50 py-5 bg-white origin-top transition-all duration-300 ease-in-out ${show ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-5 pointer-events-none"} px-3.5`}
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
                            <IoSearch
                              size={18}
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
                        {activeMenu === "main" && (
                          <ul className="flex flex-col gap-y-5 mt-4">
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link
                                to="/"
                                onClick={() => setShow(false)}
                                className="flex w-full justify-between items-center"
                              >
                                HOME <MdKeyboardArrowRight size={18} />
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
                              <Link
                                to="/lookbook"
                                onClick={() => setShow(false)}
                                className="flex w-full justify-between items-center"
                              >
                                COLLECTION <MdKeyboardArrowRight size={18} />
                              </Link>
                            </li>
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link to="/blog" className="flex w-full justify-between items-center">
                                JOURNAL <MdKeyboardArrowRight size={18} />
                              </Link>
                            </li>
                            <li className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer">
                              <Link
                                to="/lookbook"
                                onClick={() => setShow(false)}
                                className="flex w-full justify-between items-center"
                              >
                                LOOKBOOK <MdKeyboardArrowRight size={18} />
                              </Link>
                            </li>
                            <li
                              onClick={() => setActiveMenu("pages")}
                              className="font-Jost font-medium text-[14px] beforeAfterBlack flex justify-between items-center cursor-pointer"
                            >
                              PAGES <MdKeyboardArrowRight size={18} />
                            </li>
                          </ul>
                        )}
                        {/* pages sub menu */}
                        {activeMenu === "pages" && (
                          <div className="mt-4">
                            <div
                              onClick={() => setActiveMenu("main")}
                              className="flex items-center gap-x-2 mb-5 cursor-pointer text-[#222222] pb-2 border-b border-[#E4E4E4]"
                            >
                              <MdKeyboardArrowLeft size={22} />
                              <p className="font-Jost font-bold text-[13px] tracking-wide">
                                PAGES
                              </p>
                            </div>
                            <ul className="flex flex-col gap-y-4">
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/about">About Us</Link>
                              </li>
                              <li className="font-Jost font-normal text-[14px] text-[#222222] cursor-pointer">
                                <Link to="/contact">Contact Us</Link>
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
                          <FaRegUser size={16} /> MY ACCOUNT
                        </Link>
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
                  <div className="logo">
                    <Link to={"/"}>
                      <Image imgSrc={logo} />
                    </Link>
                  </div>
                  <Link to="/dashboard" className="relative">
                    <FaRegHeart size={20} className="cursor-pointer" />
                    <span className="absolute -top-2 -right-2 text-[10px]">
                      {wishlistCount}
                    </span>
                  </Link>
                  {/* Cart Icon */}
                  <div className="relative">
                    <Button
                      btnText={
                        <>
                          <AiOutlineShopping size={24} className="cursor-pointer" />
                          <span className="absolute -top-1 -right-2">
                            <span className="h-4 w-4 flex justify-center items-center bg-[#B9A16B] rounded-full">
                              <span className="text-white font-medium font-Jost text-[10px]">
                                {cartCount}
                              </span>
                            </span>
                          </span>
                        </>
                      }
                      onClick={handleCart}
                      className="relative border-0 bg-transparent p-0"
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
                        <div className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-[#FAF9F8] px-5 sm:px-10 py-6 sm:py-[33px] shadow-lg z-1000 overflow-y-auto animate-slideIn">
                          {/* Header */}
                          <div className="flex justify-between items-center mb-8 sm:mb-14">
                            <h2 className="font-Jost font-medium text-[16px] text-[#222222] uppercase">
                              SHOPPING BAG ( {cartCount} )
                            </h2>
                            <Button
                              btnText={<IoMdClose size={20} />}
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
          </Container>
        </div>
      </header>
    </>
  );
};

export default Header;
