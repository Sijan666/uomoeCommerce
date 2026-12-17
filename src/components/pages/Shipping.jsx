
import { useRef, useState } from "react";
import Button from "../Button";
import Container from "../Container";
import { useNavigate } from "react-router-dom";
import { useShop } from '../../context/ShopContext';



const Shipping = () => {

    const [selectedMethod, setSelectedMethod] = useState("bank");
    const [formError, setFormError] = useState("");
    const formRef = useRef(null);
    const navigate = useNavigate();
    const { placeOrder, cart, subtotal, discount, coupon, total, shipping, shippingCost, setShipping, user } = useShop();

    const billing = {
        firstName: user?.name?.split(" ")[0] || "",
        lastName: user?.name?.split(" ").slice(1).join(" ") || "",
        country: user?.country || "",
        street: user?.address || "",
        city: user?.city || "",
        postalCode: user?.postalCode || "",
        postcode: user?.postalCode || "",
        phone: user?.phone || "",
        email: user?.email || "",
    };
    const submitOrder = () => {
        if (!formRef.current?.reportValidity()) {
            setFormError("Please complete all required billing details.");
            return;
        }
        if (!cart.length) {
            setFormError("Your cart is empty.");
            return;
        }
        const formData = new FormData(formRef.current);
        const customer = Object.fromEntries(formData.entries());
        const order = placeOrder({ ...customer, paymentMethod: selectedMethod });
        if (!order) return;
        navigate("/receivedOrder", { state: { order } });
    };

    return (
        <>
        <section id='shipping'>
            <div className="pt-[90px] pb-25">
                <Container>
                    <div className="heading mb-12">
                        <h3 className='text-[35px] font-bold font-sans text-[#222222] uppercase'>SHIPPING AND CHECKOUT</h3>
                    </div>
                    <div className="flex flex-col lg:flex-row items-start gap-x-[304px] gap-y-10 lg:items-center pb-2.5 border-b border-[#E4E4E4]">
                        <div className="flex gap-x-2.5">
                            <h4 className='text-[18px] text-[#222222] font-sans font-medium'>01</h4>
                            <div className="">
                                <h4 className='text-[18px] text-[#222222] font-sans font-medium'>SHOPPING BAG</h4>
                                <p className='text-[14px] font-sans text-[#767676]'>Manage Your Items List</p>
                            </div>
                        </div>
                        <div className="flex gap-x-2.5">
                            <h4 className='text-[18px] text-[#222222] font-sans font-medium'>02</h4>
                            <div className="">
                                <h4 className='text-[18px] text-[#222222] font-sans font-medium'>SHIPPING AND CHECKOUT</h4>
                                <p className='text-[14px] font-sans text-[#767676]'>Checkout Your Items List</p>
                            </div>
                        </div>
                        <div className="flex gap-x-2.5">
                            <h4 className='text-[18px] text-[#222222] font-sans font-medium'>03</h4>
                            <div className="">
                                <h4 className='text-[18px] text-[#222222] font-sans font-medium'>CONFIRMATION</h4>
                                <p className='text-[14px] font-sans text-[#767676]'>Review And Submit Your Order</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-y-7.5 justify-between gap-x-[58px] items-start mt-12.5">
                        {/* left side */}
                        <div className="left lg:w-[930px] w-full">
                            <h3 className='text-base font-medium font-sans text-[#222222]'>BILLING DETAILS</h3>
                            {/* form */}
                            <form id="checkout-form" ref={formRef}>
                                <div className="mt-8.5 flex flex-col gap-7.5">
                                    <div className="flex flex-col lg:flex-row items-center gap-7.5">
                                        {/* first name */}
                                        <div className="input-container w-full md:w-[450px]">
                                            <input type="text" name="firstName" required defaultValue={billing.firstName || user?.name?.split(" ")[0] || ""} id="myInput" placeholder=" " className="input"/>
                                            <label htmlFor="myInput" className="label">First Name</label>
                                        </div>
                                        {/* last name */}
                                        <div className="input-container w-full md:w-[450px]">
                                            <input type="text" name="lastName" required defaultValue={billing.lastName || user?.name?.split(" ").slice(1).join(" ") || ""} id="myInput" placeholder=" " className="input"/>
                                            <label htmlFor="myInput" className="label">Last Name</label>
                                        </div>
                                    </div>
                                    {/* company */}
                                    <div className="input-container w-full">
                                        <input type="text" id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Company Name (optional)</label>
                                    </div>
                                    {/* countrry */}
                                    <div className="select-container">
                                        <select 
                                            id="country" name="country" required defaultValue={billing.country || ""} className="select">
                                            <option value="" disabled hidden></option>
                                            <option value="Turkey">Turkey</option>
                                            <option value="Bangladesh">Bangladesh</option>
                                            <option value="USA">USA</option>
                                        </select>
                                        <label htmlFor="country" className="select-label">Country / Region *</label>
                                    </div>
                                    {/* street */}
                                    <div className="input-container w-full">
                                        <input type="text" name="street" required defaultValue={billing.street || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Street Address *</label>
                                    </div>
                                    {/* town */}
                                    <div className="input-container w-full">
                                        <input type="text" name="city" required defaultValue={billing.city || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Town / City *</label>
                                    </div>
                                    {/* postcode */}
                                    <div className="input-container w-full">
                                        <input type="text" name="postcode" required defaultValue={billing.postcode || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Postcode / ZIP *</label>
                                    </div>
                                    {/* province */}
                                    <div className="input-container w-full">
                                        <input type="text" name="province" required defaultValue={billing.province || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Province *</label>
                                    </div>
                                    {/* phone */}
                                    <div className="input-container w-full">
                                        <input type="tel" name="phone" required defaultValue={billing.phone || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Phone *</label>
                                    </div>
                                    {/* mail */}
                                    <div className="input-container w-full">
                                        <input type="email" name="email" required defaultValue={billing.email || user?.email || ""} id="myInput" placeholder=" " className="input"/>
                                        <label htmlFor="myInput" className="label">Your Mail</label>
                                    </div>
                                    <div className="btns">
                                        <div className="flex gap-x-2.5 items-center">
                                            <input type="checkbox" name="" id="" />
                                            <Button btnText={"CREATE AN ACCOUNT?"} className={'text-[14px] font-sans text-[#222222] font-medium'}/>
                                        </div>
                                        <div className="flex gap-x-2.5 items-center mt-3">
                                            <input type="checkbox" name="" id="" />
                                            <Button btnText={"SHIP TO A DIFFERENT ADDRESS?"} className={'text-[14px] font-sans text-[#222222] font-medium'}/>
                                        </div>
                                    </div>
                                    <div className="textarea-container w-full">
                                        <textarea id="message" placeholder=" "className="textarea"></textarea>
                                        <label htmlFor="message" className="textarea-label">Order Notes (optional)</label>
                                    </div>
                                </div>
                            </form>
                        </div>
                        {/* right side */}
                        <div className="right lg:w-[420px] w-full">
                            <div className="pt-[38px] pb-[22px] pr-5 pl-5 md:pr-12.5 md:pl-[41px] border border-[#222222]">
                                <h3 className='text-base font-sans font-medium text-[#222222] pb-8'>YOUR ORDER</h3>
                                <div className="flex justify-between  md:gap-x-[134px] items-center pb-[13px] border-b border-[#E4E4E4]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>PRODUCT</h3>
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>$SUBTOTAL</h3>
                                </div>
                                {cart.map((item)=><div key={`${item.id}-${item.size}-${item.color}`} className="flex justify-between md:gap-x-[134px] pb-[13px] pt-[15px]"><h3 className='text-[14px] font-sans font-medium text-[#767676]'>{item.title} x{item.quantity}</h3><h3 className='text-[14px] font-sans font-medium text-[#767676]'>${(item.price*item.quantity).toFixed(2)}</h3></div>)}
                                <div className="flex justify-between items-center pb-[13px] pt-3.5 border-b border-[#E4E4E4]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>SUBTOTAL</h3>
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>${subtotal.toFixed(2)}</h3>
                                </div>
                                <div className="flex justify-between items-center pb-[13px] pt-3.5 border-b border-[#E4E4E4]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>DISCOUNT {coupon ? `(${coupon})` : ""}</h3>
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>-${discount.toFixed(2)}</h3>
                                </div>
                                <div className="flex justify-between items-center pb-[13px] pt-3.5 border-b border-[#E4E4E4]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>SHIPPING</h3>
                                    <h3 className='text-[14px] font-sans text-[#222222]'><select value={shipping} onChange={(event)=>setShipping(event.target.value)} className="bg-transparent"><option>Free</option><option>Flat Rate</option><option>Local Pickup</option></select> (${shippingCost.toFixed(2)})</h3>
                                </div>
                                <div className="flex justify-between items-center pb-[13px] pt-3.5 border-b border-[#E4E4E4]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>VAT</h3>
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>$0.00</h3>
                                </div>
                                <div className="flex justify-between items-center pt-[15px]">
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>TOTAL</h3>
                                    <h3 className='text-[14px] font-sans font-medium text-[#222222]'>${total.toFixed(2)}</h3>
                                </div>
                            </div>
                            <div className="mt-5 pt-[42px] pr-[31px] pb-[26px] pl-[41px] border border-[#222222]">
                                <div className="flex flex-col gap-8.75 font-sans">
                                    {/* direct bank transfer */}
                                    <div id='bank'>
                                        <label className="flex items-start gap-[15px] cursor-pointer w-fit">
                                            <input type="radio" name="payment" value="bank" checked={selectedMethod === "bank"} onChange={() => setSelectedMethod("bank")} className="hidden"/>
                                            {/* radio btn */}
                                            <div className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${selectedMethod === "bank" ? "border-[#222222]" : "border-[#E4E4E4]"}`}>
                                                {selectedMethod === "bank" && (
                                                <div className="h-2 w-2 rounded-full bg-[#222222]"></div>
                                                )}
                                            </div>
                                            <div className="">
                                                <h4 className='text-base text-[#222222]'>Direct bank transfer</h4>
                                                    {selectedMethod === "bank" && (
                                                    <p className="mt-2 text-[14px] leading-6 text-[#222222] md:w-[260px]">
                                                        Make your payment directly into our bank account. Please use your Order ID as the
                                                        payment reference. Your order will not be shipped until the funds have cleared in our
                                                        account.
                                                    </p>
                                                    )}
                                            </div>
                                        </label>
                                    </div>
                                    {/* check payments */}
                                    <div id='check'>
                                        <label className="flex items-center gap-[15px] cursor-pointer w-fit">
                                            <input type="radio" name="payment" value="check" checked={selectedMethod === "check"} onChange={() => setSelectedMethod("check")} className="hidden"/>
                                            <div className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${selectedMethod === "check" ? "border-[#222222]" : "border-[#E4E4E4]"}`}>
                                                {selectedMethod === "check" && (
                                                <div className="h-2 w-2 rounded-full bg-[#222222]"></div>
                                                )}
                                            </div>
                                            <span className="text-base text-[#222222]">Check payments</span>
                                        </label>
                                    </div>
                                    {/* cash on delivery */}
                                    <div className='cash'>
                                        <label className="flex items-center gap-[15px] cursor-pointer w-fit">
                                            <input type="radio" name="payment" value="cod" checked={selectedMethod === "cod"} onChange={() => setSelectedMethod("cod")} className="hidden"/>
                                            <div className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${selectedMethod === "cod" ? "border-[#222222]" : "border-[#E4E4E4]"}`}>
                                                {selectedMethod === "cod" && (
                                                <div className="h-2 w-2 rounded-full bg-[#222222]"></div>
                                                )}
                                            </div>
                                            <span className="text-base text-[#222222]">Cash on delivery</span>
                                        </label>
                                    </div>
                                    {/* paypal */}
                                    <div id='paypal'>
                                        <label className="flex items-center gap-[15px] cursor-pointer w-fit">
                                            <input type="radio" name="payment" value="paypal" checked={selectedMethod === "paypal"} onChange={() => setSelectedMethod("paypal")}className="hidden"/>
                                            <div className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${selectedMethod === "paypal" ? "border-[#222222]" : "border-[#E4E4E4]"}`}>
                                                {selectedMethod === "paypal" && (
                                                <div className="h-2 w-2 rounded-full bg-[#222222]"></div>
                                                )}
                                            </div>
                                            <span className="text-[16px] text-[#222222]">PayPal</span>
                                        </label>
                                    </div>
                                    {/* Policy Text */}
                                    <div className="mt-[5px]">
                                        <p className="text-[12px] leading-6 text-[#222222]">
                                        Your personal data will be used to process your order, support your experience throughout
                                        this website, and for other purposes described in our{" "}
                                        <button className="text-[#E95144] cursor-pointer">
                                            privacy policy.
                                        </button>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5">
                                {formError && <p role="alert" className="mb-3 text-sm font-sans text-[#C32929]">{formError}</p>}
                                <Button type="button" onClick={submitOrder} btnText={'PLACE ORDER'} className={'text-[14px] w-full font-sans font-medium text-white bg-[#222222] md:pr-[163px] md:pl-[164px] pt-[21px] pb-[15px]'}/>
                            </div>
                        </div>
                    </div>
                </Container>
            </div>
        </section>
        </>
    )
}

export default Shipping
