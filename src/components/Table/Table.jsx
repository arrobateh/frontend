import React from "react";
import styles from "./Table.module.css";

export function Table({
    columns = [],
    flex,
    data = [],
    width = "100%",
    radius = "var(--radius-sm)",
    height = "auto",
    textColor = "inherit",
    onRowClick,
    keyExtractor = (row, index) => row.id ?? index,
    captionText,
    emptyMessage = "Nenhum registro encontrado",
    ...rest
}) {
    const cssVars = {
        "--table-width": width,
        "--table-radius": radius,
        "--table-height": typeof height === "number" ? `${height}px` : height,
        "--table-text-color": textColor,
        "--table-flex": flex,
    };

    const hasData = Array.isArray(data) && data.length > 0;

    const totalColumns = columns.length + (onRowClick ? 1 : 0);

    return (
        <div
            className={styles.tableContainer}
            style={cssVars}
            {...rest}
        >
            <table className={styles.customTable}>
                {captionText && (
                    <caption className="srOnly">
                        {captionText}
                    </caption>
                )}

                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                scope="col"
                                className={styles.tableHeader}
                            >
                                {column.label}
                            </th>
                        ))}

                        {onRowClick && (
                            <th
                                scope="col"
                                className={styles.tableHeader}
                            >
                                <span className="srOnly">
                                    Ações
                                </span>
                            </th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {!hasData ? (
                        <tr>
                            <td
                                colSpan={totalColumns}
                                className={`${styles.tableCell} ${styles.emptyState}`}
                            >
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        data.map((row, index) => (
                            <tr
                                key={keyExtractor(row, index)}
                                className={`${styles.tableRow} ${onRowClick
                                        ? styles.clickableRow
                                        : ""
                                    }`}
                                onClick={
                                    onRowClick
                                        ? () => onRowClick(row)
                                        : undefined
                                }
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={styles.tableCell}
                                    >
                                        {column.render
                                            ? column.render(row)
                                            : row[column.key]}
                                    </td>
                                ))}

                                {onRowClick && (
                                    <td className={styles.tableCell}>
                                        <button
                                            type="button"
                                            className="srOnly"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                onRowClick(row);
                                            }}
                                            aria-label={`Mais informações sobre ${row.name ?? "o registro"
                                                }`}
                                        >
                                            Mais informações
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}