import { useEffect, useRef } from "react";
import fallbackImage from "../assets/images/images_top.png";

const finalFallback =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 1000'%3E%3Crect width='800' height='1000' fill='%23F3F1ED'/%3E%3Cpath d='M180 690h440M240 630l160-260 160 260' fill='none' stroke='%23DCD7CF' stroke-width='3'/%3E%3Ctext x='400' y='770' text-anchor='middle' fill='%23756F66' font-family='Arial,sans-serif' font-size='24' letter-spacing='8'%3EUOMO ARCHIVE%3C/text%3E%3C/svg%3E";

const Image = ({ imgSrc, className = "", imgAlt, alt, onError, ...rest }) => {
  const fallbackUsed = useRef(false);

  useEffect(() => {
    fallbackUsed.current = false;
  }, [imgSrc]);

  const handleError = (event) => {
    onError?.(event);

    if (!fallbackUsed.current) {
      fallbackUsed.current = true;
      event.currentTarget.src = fallbackImage;
      return;
    }

    event.currentTarget.src = finalFallback;
  };

  return (
    <img
      {...rest}
      src={imgSrc || fallbackImage}
      className={className}
      alt={imgAlt ?? alt ?? ""}
      loading="lazy"
      onError={handleError}
    />
  );
};

export default Image;
