import React from "react";
import { Helmet } from "react-helmet-async";
import Banner from "../layouts/Banner";
import FeaturedCollections from "../layouts/FeaturedCollections";
import LimitedEdition from "../layouts/LimitedEdition";
import Promotionalbanner from "../layouts/Promotionalbanner";
import ServicePromotion from "../layouts/ServicePromotion";
import Spring from "../layouts/Spring";
import TrendProduct from "../layouts/TrendProduct";
import UomoGram from "../layouts/UomoGram";
import CookieConsent from "../CookieConsent";
import NewsletterModal from "../NewsletterModal";

const Home = () => (
  <>
    <Helmet>
      <title>Home | uomo-eCommerce</title>
      <meta
        name="description"
        content="Welcome to uomo-eCommerce. Explore our latest collections, trend products, and limited editions!"
      />
    </Helmet>
    <Banner />
    <FeaturedCollections />
    <TrendProduct />
    <Spring />
    <Promotionalbanner />
    <LimitedEdition />
    <UomoGram />
    <ServicePromotion />
    <NewsletterModal />
    <CookieConsent />
  </>
);

export default Home;
