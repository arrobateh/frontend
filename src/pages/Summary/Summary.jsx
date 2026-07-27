import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import FilterChips from "../../components/FilterChips/FilterChips";
import { Modal } from "../../components/Modal/Modal";
import { Table } from "../../components/Table/Table";
import { Toast } from "../../components/Toast/Toast";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../services/api";
import styles from "./Summary.module.css";
import detailStyles from "../../components/Modal/DetailModal.module.css";

function Summary() {
  const [alerts, setAlerts] = useState([]);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [productsCount, setProductsCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [tableFilter, setTableFilter] = useState("all");

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const navigate = useNavigate();
  const { hasRole } = useAuth();

  const filterOptions = [
    { id: "all", label: "Visão geral" },
    { id: "critical", label: "Estoque crítico" },
    { id: "low", label: "Estoque baixo" },
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      try {
        const [alertsData, stockData, productsData] = await Promise.all([
          api.getAlerts(),
          api.getLowStockAlerts(),
          api.getProducts({ size: 1000 }),
        ]);

        setAlerts(Array.isArray(alertsData) ? alertsData : []);
        setStockAlerts(
          Array.isArray(stockData) ? stockData : [],
        );

        setProductsCount(
          productsData?.totalElements ??
          productsData?.content?.length ??
          0,
        );
      } catch (error) {
        console.error("Não foi possível carregar o resumo:", error);

        setToast({
          message: "Não foi possível carregar os dados do resumo.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const criticalCount = stockAlerts.filter(
    (product) => product.status === "Crítico",
  ).length;

  const lowCount = stockAlerts.filter(
    (product) => product.status === "Baixo",
  ).length;

  const topSoldAlert = alerts.find(
    (alert) => alert.type === "vendido",
  );

  const leastSoldAlert = alerts.find(
    (alert) => alert.type === "menos_vendido",
  );

  const topSoldName =
    topSoldAlert?.desc
      ?.split(" lidera o ranking")[0]
      ?.trim() || "Nenhum";

  const leastSoldName =
    leastSoldAlert?.desc
      ?.split(" ocupa a última")[0]
      ?.trim() || "Nenhum";

  const quantityMatch = topSoldAlert?.desc?.match(
    /com\s+(\d+)\s+unidades/i,
  );

  const topSoldQuantity = quantityMatch
    ? Number(quantityMatch[1])
    : 0;

  const filteredStockData = stockAlerts.filter((product) => {
    if (tableFilter === "critical") {
      return product.status === "Crítico";
    }

    if (tableFilter === "low") {
      return product.status === "Baixo";
    }

    return true;
  });

  const stockColumns = [
    {
      key: "skuCode",
      label: "Código produto",
    },
    {
      key: "name",
      label: "Nome",
    },
    {
      key: "stockQuantity",
      label: "Qtd. em estoque",
    },
    {
      key: "lastSale",
      label: "Última atualização",
      render: (row) => {
        if (!row.lastSale) {
          return "-";
        }

        const date = new Date(row.lastSale);

        if (Number.isNaN(date.getTime())) {
          return "-";
        }

        return formatDistanceToNow(date, {
          addSuffix: true,
          locale: ptBR,
        });
      },
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={
            row.status === "Crítico"
              ? styles.criticalBadge
              : styles.lowBadge
          }
        >
          {row.status}
        </span>
      ),
    },
  ];

  function openModal(product) {
    setSelectedProduct(product);
    setModalIsOpen(true);
  }

  function closeModal() {
    setSelectedProduct(null);
    setModalIsOpen(false);
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <div>
          <h1>Resumo operacional</h1>
        </div>
        {hasRole("ROLE_ADMIN") && (
          <div className={styles.actionGroup}>
            <Button
              title="Alertas e recomendações"
              text="Alertas e recomendações"
              onClick={() => navigate("/summary/recommendations")}
              width={190}
              height={40}
              tamButton={14}
            />
            <Button
              title="Audit Logs"
              text="Audit Logs"
              onClick={() => navigate("/summary/audit-logs")}
              width={190}
              height={40}
              tamButton={14}
            />
          </div>
        )}
      </div>

      <nav
        aria-label="Filtros de estoque"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "24px",
        }}
      >
        <FilterChips
          options={filterOptions}
          activeId={tableFilter}
          onSelect={setTableFilter}
        />
      </nav>

      <div className={styles.cardContainer}>
        <Card
          span="Estoque baixo"
          data={lowCount}
        />

        <Card
          span="Estoque crítico"
          data={criticalCount}
        />

        {hasRole("ROLE_ADMIN") && (
          <Card
            span="Produtos cadastrados"
            data={productsCount}
          />
        )}

        {hasRole("ROLE_ADMIN") && (
          <Card
            span="Menos vendido"
            data={leastSoldName}
          />
        )}
        {hasRole("ROLE_ADMIN") && (
          <Card
            span="Mais vendido"
            data={topSoldName}
          />
        )}

        {hasRole("ROLE_ADMIN") && (
          <Card
            span="Quantidade mais vendido"
            data={topSoldQuantity}
          />
        )}
      </div>

      <section className={styles.tableContainer}>
        <h2>Produtos com estoque baixo ou crítico</h2>

        {loading ? (
          <p>Carregando dados...</p>
        ) : (
          <Table
            captionText="Tabela de produtos com estoque baixo ou crítico"
            flex={1}
            emptyMessage="Nenhum alerta de estoque"
            columns={stockColumns}
            data={filteredStockData}
            onRowClick={openModal}
          />
        )}
      </section>


      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {modalIsOpen && selectedProduct && (
        <Modal
          isOpen={modalIsOpen}
          onClose={closeModal}
        >
          <div className={detailStyles.detailContent}>
            <h2 className={detailStyles.title}>
              {selectedProduct.name}
            </h2>

            <div className={detailStyles.infoGrid}>
              <div className={detailStyles.infoBlock}>
                <span className={detailStyles.infoLabel}>
                  Código SKU
                </span>

                <span className={detailStyles.infoValue}>
                  {selectedProduct.skuCode}
                </span>
              </div>

              <div className={detailStyles.infoBlock}>
                <span className={detailStyles.infoLabel}>
                  Quantidade em estoque
                </span>

                <span className={detailStyles.infoValue}>
                  {selectedProduct.stockQuantity} un.
                </span>
              </div>

              <div className={detailStyles.infoBlock}>
                <span className={detailStyles.infoLabel}>
                  Última atualização
                </span>

                <span className={detailStyles.infoValue}>
                  {selectedProduct.lastSale
                    ? new Date(
                      selectedProduct.lastSale,
                    ).toLocaleString("pt-BR")
                    : "Não informada"}
                </span>
              </div>
            </div>

            <div className={detailStyles.section}>
              <h3 className={detailStyles.sectionTitle}>
                Situação do estoque
              </h3>

              <span
                className={`
            ${detailStyles.badge}
            ${selectedProduct.status === "Crítico"
                    ? detailStyles.badgeCritical
                    : detailStyles.badgeLow
                  }
          `}
              >
                {selectedProduct.status}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Summary;