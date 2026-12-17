import { useEffect, useRef } from "react";

const finalFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
    <rect width="1200" height="900" fill="#F7F5F2"/>
    <rect x="36" y="36" width="1128" height="828" fill="none" stroke="#E6E1D8" stroke-width="2"/>
    <circle cx="600" cy="400" r="190" fill="#EFECE6"/>
    <path d="M430 505h340" stroke="#171512" stroke-width="3"/>
    <path d="M465 485l70-120 70 120M575 485l70-120 70 120" fill="none" stroke="#C32929" stroke-width="4"/>
    <text x="600" y="710" text-anchor="middle" fill="#171512" font-family="Poppins,Arial,sans-serif" font-size="42" font-weight="500" letter-spacing="14">UOMO ARCHIVE</text>
    <text x="600" y="755" text-anchor="middle" fill="#756F66" font-family="Poppins,Arial,sans-serif" font-size="18" letter-spacing="8">JOURNAL &amp; ATELIER</text>
  </svg>`,
)}`;

const Image = ({ imgSrc, fallbackSrc, className = "", imgAlt, alt, onError, ...rest }) => {
  const fallbackUsed = useRef(false);
  const imageRef = useRef(null);

  useEffect(() => {
    fallbackUsed.current = false;
    if (imageRef.current) {
      imageRef.current.src = imgSrc || fallbackSrc || finalFallback;
    }
  }, [imgSrc, fallbackSrc]);

  const handleError = (event) => {
    onError?.(event);
    const target = event.currentTarget;

    if (!fallbackUsed.current && imgSrc && fallbackSrc && fallbackSrc !== imgSrc) {
      fallbackUsed.current = true;
      target.src = fallbackSrc;
      return;
    }

    target.onerror = null;
    target.src = finalFallback;
  };

  return (
    <img
      {...rest}
      ref={imageRef}
      src={imgSrc || fallbackSrc || finalFallback}
      className={className}
      alt={imgAlt ?? alt ?? ""}
      loading="lazy"
      onError={handleError}
    />
  );
};

export default Image;
