

const Image = ({imgSrc , className, imgAlt, alt, ...rest}) => {
    return (
        <img {...rest} className={`${className} w-fit`} src={imgSrc} alt={imgAlt ?? alt ?? ""} loading="lazy"/>
    )
}

export default Image
