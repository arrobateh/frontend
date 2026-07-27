import React from "react";
import styles from "./Card.module.css";

export default function Card({
    span,
    h2,
    data,
    height = "9.5rem",
    width = "100%",
}) {
    const cssVars = {
        "--card-width":
            typeof width === "number"
                ? `${width}px`
                : width,

        "--card-height":
            typeof height === "number"
                ? `${height}px`
                : height,
    };

    const displayedData = data ?? "—";

    return (
        <div
            className={styles.container}
            style={cssVars}
        >
            <div className={styles.header}>
                {span && (
                    <span className={styles.label}>
                        {span}
                    </span>
                )}

                {h2 && (
                    <h2 className={styles.title}>
                        {h2}
                    </h2>
                )}
            </div>

            <span
                className={styles.data}
                title={String(displayedData)}
            >
                {displayedData}
            </span>
        </div>
    );
}