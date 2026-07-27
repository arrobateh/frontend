import { useEffect, useRef } from "react";
import styles from "./Modal.module.css";
import Button from "../Button/Button";

export function Modal({ isOpen, onClose, children }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen) {
            dialog.showModal();
        } else {
            dialog.close();
        }
    }, [isOpen]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleCancel = (event) => {
            event.preventDefault();
            onClose();
        };

        dialog.addEventListener("cancel", handleCancel);
        return () => {
            dialog.removeEventListener("cancel", handleCancel);
        };
    }, [onClose]);

    return (
        <dialog ref={dialogRef} className={styles.modal}>

            <div className={styles.content}>
                <div className= {styles.closeButton}>
                    <Button aria-label='Sair do modal' width={'fit-content'} text={' ✕ '} colorButton="transparent" colorHover="none" onClick={onClose} colorTitle="var(--text-color)">
                    </Button>
                </div>
                {children}
            </div>
        </dialog>
    );
}