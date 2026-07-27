import { useState, useEffect } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { ConfirmModal } from "../../components/ConfirmModal/ConfirmModal";
import styles from "./SaleDetailModal.module.css";

const PAYMENT_METHOD_LABELS = {
  CASH: "Dinheiro",
  CREDIT_CARD: "Cartão de Crédito",
  DEBIT_CARD: "Cartão de Débito",
  PIX: "PIX",
};

export function SaleDetailModal({ sale, onClose, onSaleCancelled, showToast }) {
  const [productDetails, setProductDetails] = useState({});
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { hasRole } = useAuth();

  useEffect(() => {
    if (!sale) return;

    async function loadProductDetails() {
      setLoadingDetails(true);
      try {
        const results = await Promise.all(
          sale.items.map((item) => api.getProductById(item.productId))
        );

        const detailsMap = {};
        results.forEach((product) => {
          detailsMap[product.id] = product;
        });
        setProductDetails(detailsMap);
        setLoadingDetails(false);
      } catch (error) {
        console.error(
          "Erro ao carregar detalhes dos produtos:",
          error
        );

        showToast(
          "Não foi possível carregar os detalhes dos produtos.",
          "error"
        );
        setLoadingDetails(false);
      }
    }

    loadProductDetails();
  }, [sale]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!sale) return null;

  const saleDate = new Date(sale.saleDate);
  const isCancelled = sale.status === "CANCELLED";
  const canCancel = hasRole("ROLE_ADMIN") && !isCancelled;

  async function handleConfirmCancel() {
    setCancelling(true);
    try {
      const updatedSale = await api.cancelSale(sale.id);

      onSaleCancelled(updatedSale);
      setShowCancelConfirm(false);

      showToast("Venda cancelada com sucesso.", "success");
    } catch (error) {
      console.error("Erro ao cancelar venda:", error);

      showToast(
        error.response?.data?.message ||
        "Não foi possível cancelar a venda.",
        "error"
      )
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className={styles.overlay} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sale-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="sale-detail-title">Venda #{sale.id}</h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar detalhes da venda"
          >
            ✕
          </button>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Operador (caixa)</span>
            <span className={styles.infoValue}>{sale.userName}</span>
          </div>
          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Data</span>
            <span className={styles.infoValue}>
              {saleDate.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
            </span>
          </div>
          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Horário</span>
            <span className={styles.infoValue}>
              {saleDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}
            </span>
          </div>
          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Forma de pagamento</span>
            <span className={styles.infoValue}>
              {PAYMENT_METHOD_LABELS[sale.paymentMethod] || sale.paymentMethod}
            </span>
          </div>
        </div>
        {sale.observation && (
          <div className={styles.observation}>
            <span className={styles.infoLabel}>Observação</span>
            <p>{sale.observation}</p>
          </div>
        )}

        <h3 className={styles.itemsTitle}>Produtos</h3>

        {loadingDetails ? (
          <p className={styles.loadingText}>Carregando detalhes dos produtos...</p>
        ) : (
          <div className={styles.itemsList}>
            {sale.items.map((item, index) => {
              const product = productDetails[item.productId];
              return (
                <div
                  key={item.id}
                  className={`${styles.itemBlock} ${index !== 0 ? styles.itemRowDivider : ""}`}
                >
                  <div className={styles.itemHeader}>
                    <span className={styles.itemProductName}>{item.productName}</span>
                  </div>

                  <div className={styles.itemSection}>
                    <h4 className={styles.sectionTitle}>Identificação</h4>
                    <div className={styles.sectionGrid}>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Código interno</span>
                        <span className={styles.infoValue}>{product?.codInter || "—"}</span>
                      </div>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Nome exibido no catálogo</span>
                        <span className={styles.infoValue}>{item.productName}</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.itemSection}>
                    <h4 className={styles.sectionTitle}>Códigos técnicos</h4>
                    <div className={styles.sectionGrid}>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Código de barras da embalagem</span>
                        <span className={styles.infoValue}>{product?.skuCode || "—"}</span>
                      </div>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Código original da montadora</span>
                        <span className={styles.infoValue}>{product?.oem || "—"}</span>
                      </div>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Código do fabricante da peça</span>
                        <span className={styles.infoValue}>{product?.partNumber || "—"}</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.itemSection}>
                    <h4 className={styles.sectionTitle}>Preço</h4>
                    <div className={styles.sectionGrid}>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Valor unitário</span>
                        <span className={styles.infoValue}>R$ {Number(item.unitPrice).toFixed(2)}</span>
                      </div>
                      <div className={styles.fieldBlock}>
                        <span className={styles.infoLabel}>Quantidade</span>
                        <span className={styles.infoValue}>{item.quantity}</span>
                      </div>
                      {Number(item.discount) > 0 && (
                        <div className={styles.fieldBlock}>
                          <span className={styles.infoLabel}>Desconto</span>
                          <span className={styles.infoValue}>R$ {Number(item.discount).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className={styles.totalsSection}>
          <div className={styles.totalRow}>
            <span>Subtotal</span>
            <span>R$ {Number(sale.totalValue ?? 0).toFixed(2)}</span>
          </div>
          <div className={styles.totalRow}>
            <span>Desconto total</span>
            <span>R$ {Number(sale.totalDiscount ?? 0).toFixed(2)}</span>
          </div>
          <div className={styles.finalRow}>
            <span>Total</span>
            <span>R$ {Number(sale.finalValue ?? 0).toFixed(2)}</span>
          </div>
        </div>

        {canCancel && (
          <button
            type="button"
            className={styles.cancelSaleButton}
            onClick={() => setShowCancelConfirm(true)}
          >
            Cancelar venda
          </button>
        )}

        {isCancelled && (
          <p className={styles.cancelledNotice}>Esta venda foi cancelada.</p>
        )}
      </div>

      {showCancelConfirm && (
        <ConfirmModal
          message={`Tem certeza que deseja cancelar a venda #${sale.id}? Os produtos voltarão ao estoque.`}
          confirmLabel={cancelling ? "Cancelando..." : "Cancelar venda"}
          cancelLabel="Voltar"
          onConfirm={handleConfirmCancel}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}
    </div>
  );
}