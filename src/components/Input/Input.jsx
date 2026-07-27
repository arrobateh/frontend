import React, { useId, useState } from "react";
import styles from "./Input.module.css";
import { FiEye, FiEyeOff } from "react-icons/fi";


export const Input = ({
    text,
    id,
    titleColor = "var(--text-color)",
    placeholder,
    type = "text",
    height = 50,
    width = '100%',
    inputBg = "var(--primary-bg)",
    hoverColor = "var(--primary-bg-hover)",
    border = "var(--table-border)",
    radius = 'var(--radius-sm)',
    disabled = false,
    ...rest
}) => {

    const generatedId = useId();
    const inputId = id || generatedId
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordField = type === "password";
    const actualType = isPasswordField && showPassword ? "text" : type;

    const cssVars = {
        "--input-text-color": titleColor,
        "--input-width": typeof width === "number" ? `${width}px` : width,
        "--input-height": typeof height === "number" ? `${height}px` : height,
        "--input-bg": inputBg,
        "--input-hover-bg": hoverColor || inputBg,
        "--input-radius": `${radius}`,
        "--input-border": border,
    };

    return (
        <div className={styles['container']}>
            {text ? <label htmlFor={inputId} className={styles['text']}>{text}</label> : null}

            <div className={styles['input-wrapper']}>
                <input
                    id={inputId}
                    type={actualType}
                    className={styles['input']}
                    style={cssVars}
                    placeholder={placeholder}
                    disabled={disabled}
                    {...rest}
                />
                {isPasswordField && (
                    <button
                        type="button"
                        className={styles['toggle-password']}
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Mostrar senha" : "Ocultar senha"}
                        disabled={disabled}
                        tabIndex={0}
                    >
                        {showPassword ? <FiEye size={15} /> : <FiEyeOff size={15}/>}

                    </button>
                )}
            </div>
        </div>
    );
};

export default Input;
