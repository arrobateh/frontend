import React, { useId } from "react";
import styles from "./Button.module.css";

/*
Exemplo de uso:

<Button 
  text="teste" 
  height={50} 
  width={200}  
  colorTitle='blue' 
  colorButton='white' 
  colorHover='#d99f1f' 
  radius={20} 
/>
*/

export const Button = ({
  id,
  text,
  type = "button",
  icon: Icon,
  tamButton = 16,
  tamIcon = 18,
  height = 42,
  width = 320,
  colorTitle = "#ffffff",
  familyTitle = "",
  colorButton = "var(--text-mark)",
  colorHover = "var(--text-mark-hover)",
  border = "none",
  justify = "center",
  radius = 'var(--radius-sm)',
  tooltip,
  onClick,
  ...rest
}) => {

  const fontSizeInRem = typeof tamButton === "number" ? `${tamButton / 16}rem` : tamButton;

  const generatedId = useId()
  const buttonId = id || generatedId 

  const cssVars = {
    "--btn-width": typeof width === "number" ? `${width}px` : width,
    "--btn-height": typeof height === "number" ? `${height}px` : height,
    "--btn-bg": colorButton,
    "--btn-hover-bg": colorHover || colorButton,
    "--btn-radius": `${radius}`,
    "--btn-font-size": fontSizeInRem,
    "--btn-icon-size": `${tamIcon}px`,
    "--btn-color": colorTitle,
    "--btn-font-family": familyTitle || "inherit",
    "--btn-border": border,
    "--btn-justify": justify,
  }; 

  return (
    <button
      id={buttonId}
      type={type}
      className={styles["base-button"]}
      onClick={onClick}
      style={cssVars}
      title={tooltip}
      {...rest}
    >
      {Icon && <Icon className={styles["base-icon"]} />}
      {text}
    </button>
  );
};

export default Button;