import React, { useState } from 'react';
import Container from '../Container';
import Button from '../Button';
import { useShop } from '../../context/ShopContext';

const Tracking = () => {
  const { findOrder } = useShop();
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const submitTrackingRequest = (event) => {
    event.preventDefault();
    const order = findOrder(orderId);
    const matchesEmail = !email.trim() || order?.email?.toLowerCase() === email.trim().toLowerCase();
    setResult(order && matchesEmail ? order : null);
    setSearched(true);
  };

  const shippingAddress = result?.shippingAddress || result;
  const addressText = shippingAddress
    ? [
        shippingAddress.firstName,
        shippingAddress.lastName,
        shippingAddress.street,
        shippingAddress.city,
        shippingAddress.province,
        shippingAddress.postcode,
        shippingAddress.country,
      ].filter(Boolean).join(', ')
    : 'No shipping address saved.';

  return (
    <>
      <section id='orderTracking'>
        <div className="py-[90px] font-Jost">
          <Container>
            <div className="lg:w-[500px] mx-auto">
              <div className="heading text-center">
                <h3 className='text-[35px] font-bold text-[#222222] uppercase'>Order Tracking</h3>
                <p className='pt-[42px] pb-5 text-sm text-[#767676]'>To track your order please enter your Order ID in the box below and press the "Track" button. This was given to you on your receipt and in the confirmation email you should have received.</p>
              </div>
              <form onSubmit={submitTrackingRequest} className="inputForm flex flex-col gap-7.5">
                <div className="input-container w-full md:w-[500px] mx-auto">
                  <input
                    type="text"
                    value={orderId}
                    onChange={(event) => setOrderId(event.target.value)}
                    placeholder=" "
                    className="input"
                    required
                  />
                  <label className="label">Order ID</label>
                </div>
                <div className="input-container w-full md:w-[500px] mx-auto">
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder=" "
                    className="input"
                  />
                  <label className="label">Billing Email (optional)</label>
                </div>
                <div className="btn mt-6">
                  <Button
                    type="submit"
                    btnText={'Track'}
                    className={'uppercase pt-[22px] pb-3.5 bg-black w-full text-sm text-white font-medium'}
                  />
                </div>
              </form>
              {searched && !result && (
                <p role="alert" className="mt-5 text-center text-sm text-[#C32929]">
                  No matching order was found. Check the order ID and billing email.
                </p>
              )}
              {result && (
                <div className="mt-8 font-Jost text-sm text-[#222222]">
                  <h4 className="text-base font-medium">Order {result.id}</h4>
                  <p className="mt-2">Status: {result.status || 'Processing'}</p>
                  <p className="mt-2">Order date: {new Date(result.createdAt).toLocaleDateString()}</p>
                  <p className="mt-2">Shipping address: {addressText}</p>
                  <div className="mt-4 flex flex-col gap-3">
                    {result.items?.map((item) => (
                      <div key={`${item.id}-${item.size}-${item.color}`} className="flex justify-between gap-4">
                        <span>{item.title} × {item.quantity} · {item.size} · {item.color}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4">Shipping: {result.shipping || 'Free'} (${Number(result.shippingCost || 0).toFixed(2)})</p>
                  <p className="mt-2 font-medium">Order total: ${Number(result.total || 0).toFixed(2)}</p>
                </div>
              )}
            </div>
          </Container>
        </div>
      </section>
    </>
  );
};

export default Tracking;
