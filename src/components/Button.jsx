

const Button = ({btnText , className , onClick, type = "button", disabled, ...rest}) => {
    return (
        <button type={type} disabled={disabled} className={`cursor-pointer duration-500 ${className}`} onClick={onClick} {...rest}>{btnText}</button>
    )
}

export default Button
