import React, { useState } from 'react';
import Button from './Button';

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(() => {
        const cookieAccepted = localStorage.getItem('cookieAccepted');
        return !cookieAccepted; 
    });

    const handleAccept = () => {
        localStorage.setItem('cookieAccepted', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-3 right-3 z-50 w-[calc(100vw-1.5rem)] max-w-[320px] bg-[#1a1a1a] p-4 shadow-2xl transition-all duration-500 sm:bottom-4 sm:right-4 sm:p-6">
        <p className="mb-4 text-[13px] leading-relaxed text-gray-300 sm:mb-5">
            In order to provide you a personalized shopping experience, our site uses cookies. 
            By continuing to use this site, you are agreeing to our cookie policy.
        </p>
        <Button btnText="ACCEPT"
            onClick={handleAccept}
            className="w-full bg-[#555555] py-2.5 text-xs font-bold tracking-widest text-white transition-colors hover:bg-gray-400"
        />
        </div>
    );
};

export default CookieConsent;
