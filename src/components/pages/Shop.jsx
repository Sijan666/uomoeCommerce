import React, { useEffect, useState } from "react";
import { useParams } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import Container from "../Container";
import Image from "../Image";
// import shop1 from "../../assets/shop1.png";
import shop2 from "../../assets/shop2.png";
import {
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
  MdOutlineZoomOutMap,
} from "react-icons/md";
import { FaRegHeart, FaStar } from "react-icons/fa";
import { IoShareSocialOutline } from "react-icons/io5";
import Button from "../Button";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { RxCross2 } from "react-icons/rx";
import { useRef } from "react";
import Loader from "../Loader";
import ProductforTrendy from "../ProductforTrendy";
import { fetchProductById } from "../../services/productApi";

const products = [
  {
    id: 1,
    img: shop2,
  },
  {
    id: 2,
    img: shop2,
  },
  {
    id: 3,
    img: shop2,
  },
  {
    id: 4,
    img: shop2,
  },
];

const Shop = () => {
  const { slug } = useParams();
  const { products: catalogProducts, addToCart, toggleWishlist, wishlist } = useShop();
  const [fallbackProduct, setFallbackProduct] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const product = catalogProducts.find((item) =>
    item.slug === slug || String(item.id) === slug,
  ) || (slug ? fallbackProduct : catalogProducts[0]);
  const gallery = product
    ? product.images?.length
      ? product.images
      : [product.thumbnail].filter(Boolean)
    : products.map((item) => item.img);
  const [count, setCount] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const [activeTab, setActiveTab] = useState("description");

  const handleIncrement = () => {
    setCount(count + 1);
  };

  const handleDecrement = () => {
    if (count > 0) {
      setCount(count - 1);
    }
  };

  // zoom
  const [zoomImg, setZoomImg] = useState(null);

  //   thumbnail
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const relatedProducts = catalogProducts
    .filter((item) => item.id !== product?.id && item.category === product?.category)
    .slice(0, 4);

  useEffect(() => {
    let active = true;
    const idFromSlug = slug?.match(/-(\d+)$/)?.[1] || (slug && /^\d+$/.test(slug) ? slug : null);
    if (!slug || product || !idFromSlug) {
      setIsLoadingProduct(false);
      return () => { active = false; };
    }
    setIsLoadingProduct(true);
    fetchProductById(idFromSlug)
      .then((item) => { if (active) setFallbackProduct(item); })
      .catch(() => { if (active) setFallbackProduct(null); })
      .finally(() => { if (active) setIsLoadingProduct(false); });
    return () => { active = false; };
  }, [slug, product]);

  useEffect(() => {
    setActiveIndex(0);
    setSelectedSize(product?.sizes?.[0] || "");
    setSelectedColor(product?.colors?.[0] || "");
  }, [product?.id]);

  if (isLoadingProduct) return <Loader />;

  return (
    <>
      <section id="shop">
        <div className="pt-12.5 pb-25">
          <Container>
            <div className="lg:flex gap-x-15">
              {/* left side */}
              <div className="left lg:w-[810px]">
                <div className="lg:flex gap-x-2.5">
                  {/* Thumbnail Images */}
                  <div className=" flex flex-wrap gap-x-5 justify-center lg:justify-normal lg:flex-nowrap lg:flex-col mb-5 lg:mb-0 gap-y-2.5">
                    {gallery.map((item, index) => (
                      <div
                        key={typeof item === 'string' ? item : item.id}
                        onClick={() => swiperRef.current?.slideTo(index)}
                        className={`cursor-pointer ${
                          activeIndex === index
                            ? ""
                            : "border-transparent"
                        }`}
                      >
                        <Image imgSrc={typeof item === "string" ? item : item.img} imgAlt={product?.title} className="w-[90px] h-[90px] object-cover" />
                      </div>
                    ))}
                  </div>

                  <div className="relative lg:w-[712px] lg:h-[700px]">
                    <Swiper
                      modules={[Navigation]}
                      onSwiper={(swiper) => (swiperRef.current = swiper)}
                      navigation={{
                        nextEl: ".limited-next",
                        prevEl: ".limited-prev",
                      }}
                      spaceBetween={16}
                      slidesPerView={1}
                      initialSlide={activeIndex}
                      onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
                    >
                      {gallery.map((item, index) => (
                        <SwiperSlide key={typeof item === 'string' ? item : item.id}>
                          <div className="relative w-full h-full">
                            <Image
                              imgSrc={typeof item === "string" ? item : item.img}
                              imgAlt={product?.title}
                              className={"w-full h-full"}
                            />

                            {/* Zoom Icon */}
                            <button
                              onClick={() => setZoomImg(typeof item === "string" ? item : item.img)}
                              className="absolute bottom-7.5 right-7.5 bg-white w-10 h-10 rounded-full flex items-center justify-center shadow-md"
                            >
                              <MdOutlineZoomOutMap size={18} />
                            </button>
                          </div>
                        </SwiperSlide>
                      ))}
                    </Swiper>
                    {zoomImg && (
                      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-999">
                        {/* Close Button */}
                        <button
                          onClick={() => setZoomImg(null)}
                          className="absolute top-6 right-6 text-white text-4xl"
                        >
                          <RxCross2 />
                        </button>

                        {/* Zoomed Image */}
                        <Image imgSrc={zoomImg} className="max-w-[90%] max-h-[90%] object-contain"/>
                      </div>
                    )}

                    {/* Navigation Buttons (design unchanged) */}
                    <button className="limited-prev absolute top-1/2 -translate-y-1/2 left-1 md:left-2 lg:left-[30px] z-10 cursor-pointer rounded-full bg-white h-[45px] w-[45px] shadow-md flex items-center justify-center">
                      <IoIosArrowBack size={25} className="text-[#767676]" />
                    </button>

                    <button className="limited-next absolute top-1/2 -translate-y-1/2 right-1 md:right-2 lg:right-[30px] z-10 cursor-pointer rounded-full bg-white h-[45px] w-[45px] shadow-md flex items-center justify-center">
                      <IoIosArrowForward size={25} className="text-[#767676]" />
                    </button>
                  </div>
                </div>
              </div>
              {/* right side */}
              <div className="right mt-2 lg:mt-0 lg:w-[540px]">
                <div className="flex justify-between mt-5 md:mt-0">
                  <p className="text-[#222222] font-Jost font-medium text-[14px] ">
                    HOME / THE SHOP
                  </p>
                  <div className="flex gap-x-7">
                    <div className="flex gap-x-2 items-center cursor-pointer">
                      <MdKeyboardArrowLeft />
                      <p className="text-[#222222] font-Jost font-medium text-[14px]">
                        PREV
                      </p>
                    </div>
                    <div className="flex gap-x-2 items-center cursor-pointer">
                      <p className="text-[#222222] font-Jost font-medium text-[14px]">
                        NEXT
                      </p>
                      <MdKeyboardArrowRight />
                    </div>
                  </div>
                </div>
                <div className="mt-10">
                  <h3 className="text-[26px] font-Jost text-[#222222]">
                    {product?.title || 'Loading product...'}
                  </h3>
                  <h4 className="pt-[7px] text-[#222222] font-medium font-Jost text-[22px]">
                    ${Number(product?.offerPrice || product?.price || 0).toFixed(2)}
                  </h4>
                  {product?.offerPrice && (
                    <p className="pt-1 font-Jost text-sm text-[#767676] line-through">
                      ${Number(product.price).toFixed(2)}
                    </p>
                  )}
                  <p className="pt-2 font-Jost text-sm text-[#767676]">
                    {product?.rating ? `${product.rating.toFixed(1)} / 5` : ""}
                  </p>
                  <p className="pt-[25px] font-Jost text-[14px] text-[#222222]">
                    {product?.description}
                  </p>
                </div>
                <div className="flex flex-col md:flex-row gap-y-5 items-center gap-x-5 mt-[35px]">
                  <div className="flex items-center justify-between border-2 border-[#E4E4E4] gap-x-5 pt-5 pb-4 pr-[18px] pl-[21px]">
                    <Button
                      btnText="-"
                      onClick={handleDecrement}
                      className="text-[#767676] font-Jost text-base cursor-pointer"
                    />
                    <p className="text-[#767676] font-Jost text-base leading-6">
                      {count}
                    </p>
                    <Button
                      btnText="+"
                      onClick={handleIncrement}
                      className="text-[#767676] font-Jost text-base cursor-pointer"
                    />
                  </div>
                  <div className="btn">
                    <Button
                      onClick={() => product && addToCart(product, { size: selectedSize, color: selectedColor, quantity: count })}
                      btnText="Add to Cart"
                      className="px-[95px] pt-[21px] pb-[15px] bg-[#222222] border-2 border-[#222222] cursor-pointer text-white text-[14px] font-Jost uppercase leading-6"
                    />
                  </div>
                </div>
                <div className="mt-6 flex flex-col gap-4 font-Jost text-sm text-[#222222]">
                  <label className="flex items-center gap-3">
                    Size
                    <select value={selectedSize} onChange={(event) => setSelectedSize(event.target.value)} className="border border-[#E4E4E4] px-3 py-2">
                      {(product?.sizes || []).map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-3">
                    Color
                    <select value={selectedColor} onChange={(event) => setSelectedColor(event.target.value)} className="border border-[#E4E4E4] px-3 py-2">
                      {(product?.colors || []).map((color) => <option key={color} value={color}>{color}</option>)}
                    </select>
                  </label>
                </div>
                <div className="mt-[35px] ">
                  <div className="flex gap-x-[31px] items-center justify-center md:justify-normal">
                    <Button btnText={<><FaRegHeart size={16} className={wishlist.includes(product?.id) ? 'text-[#D6001C]' : ''} /><h4 className="text-[#222222] font-Jost font-medium text-[13px]">ADD TO WISHLIST</h4></>} onClick={() => product && toggleWishlist(product.id)} className="gap-x-2 flex items-center beforeAfterBlack cursor-pointer" />
                    <div className="gap-x-2 flex items-center beforeAfterBlack">
                      <IoShareSocialOutline size={16} />
                      <h4 className="text-[#222222] font-Jost font-medium text-[13px]">
                        SHARE
                      </h4>
                    </div>
                  </div>
                </div>
                <div className="mt-8">
                  <p className="text-[13px] text-[#767676] font-Jost leading-6">
                    SKU:{" "}
                    <span className="text-[13px] text-[#222222] font-Jost">
                      {product?.id ?? "N/A"}
                    </span>
                  </p>
                  <p className="text-[13px] text-[#767676] font-Jost leading-6">
                    Categories:{" "}
                    <span className="text-[13px] text-[#222222] font-Jost">
                      {product?.category}
                    </span>
                  </p>
                  <p className="text-[13px] text-[#767676] font-Jost leading-6">
                    Tags:{" "}
                    <span className="text-[13px] text-[#222222] font-Jost">
                      {product?.tags?.join(', ')}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {relatedProducts.length > 0 && (
              <section className="mt-20">
                <h2 className="text-center font-Jost text-[20px] md:text-[30px] text-[#222222] mb-8">
                  RELATED PRODUCTS
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-7.5">
                  {relatedProducts.map((relatedProduct) => (
                    <ProductforTrendy
                      key={relatedProduct.id}
                      product={relatedProduct}
                      productId={relatedProduct.id}
                      productImg={relatedProduct.thumbnail}
                      productType={relatedProduct.category}
                      productTitle={relatedProduct.title}
                      productPrice={relatedProduct.price}
                      offerPrice={relatedProduct.offerPrice}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Tabs Section */}
            <div className="mt-25">
              <div className="btn flex justify-center gap-x-5 md:gap-x-[70px]">
                <button
                  onClick={() => setActiveTab("description")}
                  className={`font-Jost text-[12px] md:text-base font-medium duration-300 cursor-pointer beforeAfterallcolor ${activeTab === "description" ? "text-[#222222]" : "text-[#767676] hover:text-[#222222]"}`}
                >
                  DESCRIPTION
                </button>
                <button
                  onClick={() => setActiveTab("additional")}
                  className={`font-Jost text-[12px] md:text-base font-medium duration-300 cursor-pointer beforeAfterallcolor ${activeTab === "additional" ? "text-[#222222]" : "text-[#767676] hover:text-[#222222]"}`}
                >
                  ADDITIONAL INFORMATION
                </button>
                <button
                  onClick={() => setActiveTab("reviews")}
                  className={`font-Jost text-[12px] md:text-base font-medium duration-300 cursor-pointer beforeAfterallcolor ${activeTab === "reviews" ? "text-[#222222]" : "text-[#767676] hover:text-[#222222]"}`}
                >
                  REVIEWS (3)
                </button>
              </div>

              {/* desc  */}
              {activeTab === "description" && (
                <div className="lg:w-[930px] mx-auto">
                  <div className="mt-12.5">
                    <h4 className="text-[#222222] text-base font-Jost font-medium">
                      Sed do eiusmod tempor incididunt ut labore
                    </h4>
                    <div className="pt-10">
                      <p className="text-[14px] font-Jost text-[#222222] leading-7.5">
                        Lorem ipsum dolor sit amet, consectetur adipisicing
                        elit, sed do eiusmod tempor incididunt ut labore et
                        dolore magna aliqua. Ut enim ad minim veniam, quis
                        nostrud exercitation ullamco laboris nisi ut aliquip ex
                        ea commodo consequat. Duis aute irure dolor in
                        reprehenderit in voluptate velit esse cillum dolore eu
                        fugiat nulla pariatur. Excepteur sint occaecat cupidatat
                        non proident, sunt in culpa qui officia deserunt mollit
                        anim id est laborum. Sed ut perspiciatis unde omnis iste
                        natus error sit voluptatem accusantium doloremque
                        laudantium, totam rem aperiam, eaque ipsa quae ab illo
                        inventore veritatis et quasi architecto beatae vitae
                        dicta sunt explicabo.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-[30px] md:gap-[151px] mt-[39px]">
                    <div>
                      <h3 className="text-[15px] md:text-[16px] font-medium text-[#222222] font-Jost leading-[30px] mb-3">
                        Why choose product?
                      </h3>
                      <ul className="list-disc list-inside text-[13px] md:text-[14px] text-[#222222] font-Jost leading-[30px]">
                        <li>Creat by cotton fibric with soft and smooth</li>
                        <li>
                          Simple, Configurable (e.g. size, color, etc.), bundled
                        </li>
                        <li>Downloadable/Digital Products, Virtual Products</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-[15px] md:text-[16px] font-medium text-[#222222] font-Jost leading-[30px] mb-3">
                        Sample Number List
                      </h3>
                      <ol className="list-decimal list-inside text-[13px] md:text-[14px] text-[#222222] font-Jost leading-[30px]">
                        <li>Create Store-specific attrittbutes on the fly</li>
                        <li>
                          Simple, Configurable (e.g. size, color, etc.), bundled
                        </li>
                        <li>Downloadable/Digital Products, Virtual Products</li>
                      </ol>
                    </div>
                  </div>
                  <div className="mt-[37px]">
                    <h3 className="text-[15px] md:text-[16px] font-medium text-[#222222] font-Jost leading-[30px]">
                      Lining
                    </h3>
                    <p className="text-[13px] md:text-[14px] text-[#222222] font-Jost leading-[30px]">
                      100% Polyester, Main: 100% Polyester.
                    </p>
                  </div>
                </div>
              )}

              {/* additional */}
              {activeTab === "additional" && (
                <div className="md:w-[930px] mx-auto mt-20">
                  <div className="flex">
                    <ul className="flex flex-col gap-y-[31px]">
                      <div className="flex items-center gap-x-[58px]">
                        <li className="text-base font-Jost font-medium text-[#222222] w-[82px]">
                          Weight
                        </li>
                        <li className="text-[14px] font-Jost text-[#222222]">
                          1.25 kg
                        </li>
                      </div>
                      <div className="flex items-center gap-x-[58px]">
                        <li className="text-base font-Jost font-medium text-[#222222] w-[82px]">
                          Dimensions
                        </li>
                        <li className="text-[14px] font-Jost text-[#222222]">
                          90 x 60 x 90 cm
                        </li>
                      </div>
                      <div className="flex items-center gap-x-[58px]">
                        <li className="text-base font-Jost font-medium text-[#222222] w-[82px]">
                          Size
                        </li>
                        <li className="text-[14px] font-Jost text-[#222222]">
                          XS, S, M, L, XL
                        </li>
                      </div>
                      <div className="flex items-center gap-x-[58px]">
                        <li className="text-base font-Jost font-medium text-[#222222] w-[82px]">
                          Color
                        </li>
                        <li className="text-[14px] font-Jost text-[#222222]">
                          Black, Orange, White
                        </li>
                      </div>
                      <div className="flex items-center gap-x-[58px]">
                        <li className="text-base font-Jost font-medium text-[#222222] w-[82px]">
                          Storage
                        </li>
                        <li className="text-[14px] font-Jost text-[#222222]">
                          Relaxed fit shirt-style dress with a rugged
                        </li>
                      </div>
                    </ul>
                  </div>
                </div>
              )}

              {/* reviews */}
              {activeTab === "reviews" && (
                <div className="md:w-[930px] mx-auto mt-20">
                  <div>
                    <h2 className="font-Jost font-medium text-[16px] md:text-[18px] text-[#222222] mt-[50px] mb-[26px]">
                      Reviews
                    </h2>
                    {/* Review 1 */}
                    <div className="flex gap-4 pb-[23px] border-b border-[#E4E4E4] mb-10">
                      <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] rounded-full bg-[#E4E4E4] shrink-0"></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-Jost text-[13px] md:text-[14px] text-[#222222]">
                              Janice Miller
                            </p>
                            <p className="font-Jost text-[13px] md:text-[14px] text-[#767676]">
                              April 06, 2020
                            </p>
                          </div>
                          <div className="flex gap-1 text-[#EEBA36]">
                            <FaStar /> <FaStar /> <FaStar /> <FaStar />{" "}
                            <FaStar />
                          </div>
                        </div>
                        <p className="font-Jost text-[13px] md:text-[14px] text-[#767676] leading-6 mt-5">
                          Nam libero tempore, cum soluta nobis est eligendi
                          optio cumque nihil impedit quo minus id quod maxime
                          placeat facere possimus, omnis voluptas assumenda
                          est...
                        </p>
                      </div>
                    </div>
                    {/* Review 2 */}
                    <div className="flex gap-4">
                      <div className="w-[50px] h-[50px] md:w-[60px] md:h-[60px] rounded-full bg-[#E4E4E4] shrink-0"></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-Jost font-medium text-[13px] md:text-[14px] text-[#222222]">
                              Benjam Porter
                            </p>
                            <p className="font-Jost text-[13px] md:text-[14px] text-[#767676]">
                              April 06, 2020
                            </p>
                          </div>
                          <div className="flex gap-1 text-[#EEBA36]">
                            <FaStar /> <FaStar /> <FaStar /> <FaStar />{" "}
                            <FaStar />
                          </div>
                        </div>
                        <p className="font-Jost text-[13px] md:text-[14px] text-[#767676] leading-6 mt-5">
                          Nam libero tempore, cum soluta nobis est eligendi
                          optio cumque nihil impedit quo minus id quod maxime
                          placeat facere possimus, omnis voluptas assumenda
                          est...
                        </p>
                      </div>
                    </div>
                  </div>
                  {/* Review Form */}
                  <div className="mt-[54px]">
                    <h2 className="font-Jost font-medium text-[16px] md:text-[18px] text-[#222222] mb-1">
                      Be the first to review "Message Cotton T-Shirt"
                    </h2>
                    <p className="font-Jost text-[13px] md:text-[14px] text-[#222222] mb-[30px]">
                      Your email address will not be published. Required fields
                      are marked *
                    </p>

                    <div className="flex items-center gap-[18px] mb-[26px]">
                      <p className="font-Jost text-[13px] md:text-[14px] text-[#222222] leading-6">
                        Your rating *
                      </p>
                      <div className="flex gap-1 text-[#EEBA36]">
                        <FaStar /> <FaStar /> <FaStar /> <FaStar /> <FaStar />
                      </div>
                    </div>
                    <textarea
                      placeholder="Your Review"
                      className="w-full border border-[#E4E4E4] p-4 font-Jost text-[13px] md:text-[14px] text-[#767676] h-[213px] resize-none outline-[#222222] mb-[30px]"
                    />
                    <div className="relative border border-[#E4E4E4] mb-[30px]">
                      <span className="absolute -top-2.5 left-3 bg-white px-1 font-Jost text-[13px] md:text-[14px] text-[#222222] leading-6">
                        Name *
                      </span>
                      <input
                        type="text"
                        placeholder="Your name"
                        className="w-full p-4 font-Jost text-[13px] md:text-[14px] text-[#222222] outline-[#222222]"
                      />
                    </div>
                    <input
                      type="email"
                      placeholder="Email address *"
                      className="w-full border border-[#E4E4E4] p-4 font-Jost text-[13px] md:text-[14px] text-[#767676] outline-[#222222] mb-[27px]"
                    />
                    <div className="flex items-center gap-2 mb-[27px]">
                      <input type="checkbox" id="save" className="w-4 h-4" />
                      <label
                        htmlFor="save"
                        className="font-Jost text-[13px] md:text-[14px] text-[#767676]"
                      >
                        Save my name, email, and website in this browser for the
                        next time I comment.
                      </label>
                    </div>
                    <Button
                      className="bg-[#222222] text-white font-Jost font-medium leading-6 text-[13px] md:text-[14px] pr-[77px] pl-[74px] pt-[22px] pb-3.5 uppercase"
                      btnText="submit"
                    />
                  </div>
                </div>
              )}
            </div>
          </Container>
        </div>
      </section>
    </>
  );
};

export default Shop;
