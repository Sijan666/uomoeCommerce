
import Image from "./Image";
import Button from "./Button";
import { Link } from "react-router-dom";

const FeaturedProducts = ({imgSrc,imgAlt,price,category,product}) => {
  const image = product?.thumbnail || imgSrc;
  return (
    <>
      <div className="relative group overflow-hidden hover:bg-red">
        <Image imgSrc={image} imgAlt={(typeof imgAlt === 'string' ? imgAlt : '') || product?.title} />
        <div className="absolute bottom-0 left-0 right-0 w-full h-0 bg-[#D6001C]/80 group-hover:h-full transition-all duration-500 ease-in-out"></div>
        <div className=" absolute bottom-3 md:bottom-10 left-10">
          <p className=" group-hover:text-white transition-color duration-500 text-[14px] md:text-[18px] font-medium font-Jost text-[#222222] pb-2">{product ? `STARTING AT $${product.offerPrice || product.price}` : price}</p>
          <h3 className="  group-hover:text-white transition-color duration-500 pb-[15px] text-[#000000] text-[22px] md:text-[26px] font-medium font-Jost">
            {product?.title || category}
          </h3>
          {product ? <Link to={`/product/${product.id}`}><Button className={"hover:after:w-12.5 group-hover:after:bg-white group-hover:text-white transition-color duration-500 text-[14px] font-medium beforeAfterwhite"} btnText={"SHOP NOW"} /></Link> : <Button className={"hover:after:w-12.5 group-hover:after:bg-white group-hover:text-white transition-color duration-500 text-[14px] font-medium beforeAfterwhite"} btnText={"SHOP NOW"} />}
        </div>
      </div>
    </>
  );
};

export default FeaturedProducts;
