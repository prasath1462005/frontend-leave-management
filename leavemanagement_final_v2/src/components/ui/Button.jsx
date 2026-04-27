function Button({
  children,
  type = "button",
  variant = "primary",
  fullWidth = false,
  isLoading = false,
  ...props
}) {
  const className = ["button", `button--${variant}`, fullWidth ? "button--full" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={className} disabled={isLoading || props.disabled} {...props}>
      {isLoading ? "Please wait..." : children}
    </button>
  );
}

export default Button;
