import React from "react";
import styles from "./CheckBox.module.css";

export const Checkbox = ({
    id,
    name,
    label,
    checked,
    onChange,
    ...rest
}) => {
    return (
       <label className={styles["checkbox-wrapper"]}>
            <input
                id={id}
                name={name}
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className={styles["checkbox-field"]}
                {...rest}
            />
             <span className={styles["checkbox-custom"]}></span>

             <span className={styles["checkbox-label"]}>
                {label}
             </span>
        </label>
    );


}