import React, { useId } from "react";
import styles from "./Select.module.css";

export const Select = ({
    id,
    text,
    placeholder = "Todos",
    titleColor = "var(--text-color)",
    options = [],
    height = 50,
    width = '100%',
    inputText = "var(--text-color)",
    inputBg = "var(--primary-bg)",
    hoverColor = "var(--primary-bg-hover)",
    border = "var(--table-border)",
    radius = 'var(--radius-sm)',
    ...rest
}) => {

    const generatedId = useId();
    const selectId = id || generatedId

    const cssVars = {
        "--input-text-color": titleColor,
        "--input-width": typeof width === "number" ? `${width}px` : width,
        "--input-height": typeof height === "number" ? `${height}px` : height,
        "--input-bg": inputBg,
        "--input-hover-bg": hoverColor || inputBg,
        "--input-radius": `${radius}`,
        "--input-border": border,
        "--input-text": inputText,
    };

    return (
        <div className={styles['container']}>
            {text ? <label htmlFor={selectId} className={styles['text']}>{text}</label> : null}
            <select
                id={selectId}
                className={styles['select']}
                style={cssVars}
                {...rest}
            >
                <option value="">{placeholder}</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default Select;