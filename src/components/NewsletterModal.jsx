import React, { useState, useEffect } from 'react';
import Image from './Image';
import Button from './Button';

const NewsletterModal = () => {
    const [isOpen, setIsOpen] = useState(() => localStorage.getItem('uomo_newsletter_dismissed') !== 'true' && !localStorage.getItem('uomo_newsletter_subscription'));
    const [message, setMessage] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
        if (localStorage.getItem('uomo_newsletter_dismissed') !== 'true' && !localStorage.getItem('uomo_newsletter_subscription')) setIsOpen(true);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-all duration-300">
            <div className="relative flex max-h-[90vh] w-full max-w-[900px] flex-col overflow-y-auto bg-white shadow-2xl md:flex-row md:gap-x-4 lg:h-[450px] lg:max-h-none lg:gap-x-10">
                <Button btnText={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" /></svg>}
                onClick={() => { localStorage.setItem('uomo_newsletter_dismissed', 'true'); setIsOpen(false); }}
                className="absolute top-4 right-4 text-gray-500 hover:text-black z-10 transition-colors cursor-pointer"
                >
                </Button>
                {/* left side*/}
                <div className="relative w-full lg:w-[450px] overflow-hidden">
                    <Image
                        imgSrc="https://images.unsplash.com/photo-1580303153022-9065e6c03f22?auto=format&fit=crop&w=1600&q=80"
                        fallbackSrc="/assets/1.png"
                        className="absolute inset-0 w-full h-full object-cover"
                        alt="Luxury fashion editorial"
                    />
                </div>
                {/* right side */}
                <div className="flex w-full min-w-0 flex-col justify-center bg-white p-4 sm:p-6 md:flex-1 lg:w-[370px] lg:flex-none lg:p-4">
                    <h2 className="mb-4 pr-8 text-[20px] font-medium text-[#222222] font-sans md:text-[26px]">Sign Up to Our Newsletter</h2>
                    <p className="mb-6 text-sm text-[#222222] font-sans md:mb-10">
                        Be the first to get the latest news about trends, promotions, and much more!
                    </p>
                    <form 
                        onSubmit={(e) => {
                        e.preventDefault();
                        const email = e.currentTarget.querySelector('input[type="email"]').value;
                        localStorage.setItem('uomo_newsletter_subscription', JSON.stringify({ email, subscribedAt: new Date().toISOString() }));
                        setMessage('Thank you for subscribing!');
                        }} 
                        className="flex min-w-0 border border-gray-200 p-2"
                    >
                        <input
                        type="email"
                        required
                        placeholder="Your email address"
                        className="min-w-0 flex-1 bg-transparent px-3 text-sm focus:outline-none placeholder-gray-400"
                        />
                        <Button type="submit" btnText="JOIN" className="shrink-0 text-sm font-bold tracking-widest text-black px-4 hover:text-gray-600 transition" />
                    </form>
                    {message && <p className="mt-3 text-sm text-[#222222] font-sans" role="status">{message}</p>}
                </div>
            </div>
        </div>
    );
};

export default NewsletterModal;
