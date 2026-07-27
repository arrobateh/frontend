import styles from "./FilterChips.module.css"
import React from 'react'

export default function FilterChips({ options, activeId, onSelect }) {
    return (
        <div className={styles.container}>
            {options.map((option) => {
                const isActive = option.id === activeId
                return (
                    <button
                        key={option.id}
                        type="button"
                        className={`${styles.chip} ${isActive ? styles.active : ""} `}
                        onClick={() => onSelect(option.id)}
                    >
                        {option.label}
                    </button>
                )
            })
            }
        </div>
    )
}
