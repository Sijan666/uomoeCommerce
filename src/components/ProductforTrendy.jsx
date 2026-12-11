import React from 'react'
import Image from './Image'
import { IoMdHeart } from 'react-icons/io'
import Button from './Button';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

const ProductforTrendy = ({ className, productImg, imgClassName, productType, productTitle, productPrice, offerPrice, productId, product }) => {
    const shop = useShop();
    const item = product || shop.products.find((entry) => entry.id === productId || entry.title === productTitle) ||
        { id: productId, title: productTitle, category: productType, price: Number(String(productPrice || '').replace(/[^\d.]/g, '')) || 0,
          offerPrice: offerPrice ? Number(String(offerPrice).replace(/[^\d.]/g, '')) : undefined, thumbnail: productImg };
    const isLiked = shop.wishlist.includes(item.id);

    return (
        <div className={`${className}`}>
            <div className="img relative group overflow-hidden">
                <Link to={item.id ? `/product/${item.slug || item.id}` : '/shop'}>
                    <Image imgSrc={item.thumbnail || item.images?.[0] || productImg} imgAlt={item.title || productTitle} className={`w-full ${imgClassName || ''}`} />
                </Link>
                <div className="relative px-2.5">
                    <div className="absolute left-0 right-0 pb-2.5 pt-4 bottom-2.5 opacity-0 translate-y-8 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-in-out flex justify-center bg-white lg:w-[310px] mx-auto">
                        <Button btnText={'ADD TO CART'} onClick={() => shop.addToCart(item)} className={'text-black text-sm font-Jost font-medium leading-6'}/>
                    </div>
                </div>
            </div>
            <div className="mt-3.5">
                <div className="flex justify-between items-center">
                    <p className='text-[14px] font-Jost text-[#767676]'>{item.category || productType}</p>
                    <IoMdHeart onClick={() => shop.toggleWishlist(item.id)} className={`cursor-pointer transition-colors duration-300 ${isLiked ? 'text-[#D6001C]' : 'text-[#767676]'}`} />
                </div>
                <div className="mt-1.5">
                    <Link to={item.id ? `/product/${item.slug || item.id}` : '/shop'}><h4 className='text-[#222222] font-Jost text-base'>{item.title || productTitle}</h4></Link>
                </div>
                <div className="flex gap-x-2 mt-1">
                    {(item.offerPrice || offerPrice) ? <>
                        <p className='text-[#767676] font-Jost text-base line-through'>${Number(item.price || 0).toFixed(2)}</p>
                        <p className='text-[#D6001C] font-Jost text-base'>${Number(item.offerPrice ?? offerPrice).toFixed(2)}</p>
                    </> : <p className='text-[#767676] font-Jost text-base'>${Number(item.price || 0).toFixed(2)}</p>}
                </div>
            </div>
        </div>
    )
}

export default ProductforTrendy
