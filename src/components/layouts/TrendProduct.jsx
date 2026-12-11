import React from 'react'
import Container from '../Container'
import ProductforTrendy from '../ProductforTrendy'
import { useShop } from '../../context/ShopContext'

const TrendProduct = () => {
    const { products } = useShop();
    const featuredProducts = products.slice(0, 8);
    return <section id='trendyProduct'>
        <div className="pt-[94px] pb-25">
            <Container>
                <div className="heading"><h3 className='text-center font-Jost text-[20px] lg:text-[35px] text-[#222222]'>OUR TRENDY <span className='font-bold'>PRODUCTS</span></h3></div>
                <div className="mt-[29px]"><div className="flex flex-wrap justify-center gap-5">
                    <button className='beforeAfter font-medium text-base'>ALL</button><button className='beforeAfter font-medium text-base'>NEWARRIVALS</button><button className='beforeAfter font-medium text-base'>BEST SELLER </button><button className='beforeAfter font-medium text-base'>TOP RATING</button>
                </div></div>
                <div className="mt-[41px]"><div className="grid grid-cols-2 md:grid-cols-4 gap-7.5">
                    {featuredProducts.map((product) => <ProductforTrendy key={product.id} product={product} productId={product.id} productImg={product.thumbnail} productType={product.category} productTitle={product.title} productPrice={product.price} offerPrice={product.offerPrice} />)}
                </div>
                    <div className="btn mt-[42px] text-center"><button className='font-Jost text-[14px] font-medium text-[#222222] beforeAfter '>SEE ALL PRODUCT</button></div>
                </div>
            </Container>
        </div>
    </section>
}
export default TrendProduct
