import { ButtonHTMLAttributes, forwardRef } from "react";
import styles from "./button.module.scss";

type ButtonTypes = "primary" | "secondary" | "danger" | "info" | "success";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  defaultButtonType?: ButtonTypes;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, style, className, defaultButtonType, type = "button", ...rest }, ref) => {
    return (
      <button
        ref={ref}
        {...rest}
        onClick={rest.onClick}
        style={style}
        className={`${styles.button} ${className ?? ""} ${
          defaultButtonType ? styles[defaultButtonType] : ""
        }`}
        type={type}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
