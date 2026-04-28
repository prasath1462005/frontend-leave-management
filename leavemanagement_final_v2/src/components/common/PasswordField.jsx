import { useState } from "react";
import { AppIcon } from "../icons/AppIcon";

function PasswordField({
  id,
  name,
  value,
  onChange,
  placeholder,
  autoComplete,
  inputClassName = "",
  wrapperClassName = "",
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`password-field-shell ${wrapperClassName}`.trim()}>
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        className={`password-field-input ${inputClassName}`.trim()}
      />
      <button
        type="button"
        className="toggle-password password-field-toggle"
        onClick={() => setVisible((current) => !current)}
        disabled={disabled}
      >
        <AppIcon name={visible ? "eye-off" : "eye"} size={14} />
      </button>
    </div>
  );
}

export default PasswordField;
