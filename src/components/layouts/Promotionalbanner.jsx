import Container from "../Container";
import FeaturedProducts from "../FeatureProduct";
import feaureProducts from "../../assets/feaureProducts.png"
import { useShop } from '../../context/ShopContext';

const Promotionalbanner = () => {
    const { products } = useShop();
    return (
        <section className="mt-25">
            <Container>
            <div className="grid md:grid-cols-2 gap-7.5">
                <FeaturedProducts
                imgSrc={feaureProducts}
                imgAlt={feaureProducts}
                price={"STARTING AT $19"}
                category={"Men’s T-Shirts"}
                product={products[8]}
                />
                <FeaturedProducts
                imgSrc={feaureProducts}
                imgAlt={feaureProducts}
                price={"STARTİNG AT $39"}
                category={"Men’s Sportswear"}
                product={products[9]}
                />
            </div>
            </Container>
        </section>
    )
}

export default Promotionalbanner
