import { useState, useEffect, useCallback, useMemo } from "react";
import { Table } from "../../components/Table/Table";
import { Button } from "../../components/Button/Button";
import { api } from "../../services/api";
import styles from "./SalesHistory.module.css";
import { SaleDetailModal } from "./SaleDetailModal";
import { useAuth } from "../../contexts/AuthContext";
import { DateRangeFilter } from "../../components/DateRangeFilter/DateRangeFilter";
import Select from "../../components/Select/Select";
import { Toast } from "../../components/Toast/Toast";

const PAGE_SIZE = 5;

function toIsoDate(date) {
  if (!date) return undefined;
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function SalesHistory() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole("ROLE_ADMIN");

  const [sales, setSales] = useState([]);
  const [operators, setOperators] = useState([]);
  const [products, setProducts] = useState([]);
  const [showSaleDetailModal, setShowSaleDetailModal] = useState(false);
  const [loadingSales, setLoadingSales] = useState(true);

  const [dateRange, setDateRange] = useState({
    from: today(),
    to: today(),
  });
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    from: today(),
    to: today(),
    operatorId: "",
    productId: "",
  });

  const [selectedSale, setSelectedSale] = useState(null);
  const [toast, setToast] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    async function loadFilters() {
      try {
        const productsPage = await api.getProducts({ size: 1000 });
        setProducts(productsPage?.content ?? []);

        if (isAdmin) {
          const usersPage = await api.getUsers({ size: 1000 });
          setOperators(usersPage?.content ?? []);
        }
      } catch (error) {
        console.error("Erro ao carregar filtros do histórico:", error);
      }
    }
    loadFilters();
  }, [isAdmin]);

  const loadSales = useCallback(async () => {
    setLoadingSales(true);
    try {
      const salesPage = await api.getSales({
        page: page - 1,
        size: PAGE_SIZE,
        startDate: toIsoDate(appliedFilters.from),
        endDate: toIsoDate(appliedFilters.to),
        userId: appliedFilters.operatorId || undefined,
        productId: appliedFilters.productId || undefined,
      });
      const salesList = salesPage?.content ?? [];

      setSales(salesList);
      setTotalPages(salesPage?.totalPages || 1);
      setTotalItems(salesPage?.totalElements ?? salesList.length);
    } catch (error) {
      console.error("Erro ao carregar dados do histórico:", error);
      setToast({
        message: "Não foi possível carregar o histórico de vendas.",
        type: "error",
      });
    } finally {
      setLoadingSales(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  function handleFilter() {
    setAppliedFilters({
      from: dateRange?.from ?? null,
      to: dateRange?.to ?? null,
      operatorId: selectedOperatorId,
      productId: selectedProductId,
    });
    setPage(1);
    setSelectedSale(null);
  }

  const activeSales = useMemo(
    () => sales.filter((sale) => sale.status !== "CANCELLED"),
    [sales]
  );

  const totalRevenue = activeSales.reduce(
    (sum, sale) => sum + Number(sale.finalValue ?? 0),
    0
  );
  const totalItemsSold = activeSales.reduce(
    (sum, sale) =>
      sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  function handleSaleCancelled(updatedSale) {
    setSales((prev) =>
      prev.map((s) => (s.id === updatedSale.id ? updatedSale : s))
    );
    setSelectedSale(updatedSale);
  }

  const columns = [
    { key: "id", label: "Venda", render: (row) => `#${row.id}` },
    {
      key: "saleDate",
      label: "Hora",
      render: (row) =>
        new Date(row.saleDate).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "America/Sao_Paulo",
        }),
    },
    { key: "userName", label: "Operador" },
    {
      key: "items",
      label: "Itens",
      render: (row) => row.items.reduce((sum, item) => sum + item.quantity, 0),
    },
    {
      key: "finalValue",
      label: "Total",
      render: (row) => `R$ ${Number(row.finalValue ?? 0).toFixed(2)}`,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={
            row.status === "CANCELLED" ? styles.statusCancelled : styles.statusCompleted
          }
        >
          {row.status === "CANCELLED" ? "Cancelada" : "Completa"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Detalhes",
      render: (row) => (
        <button
          type="button"
          className={styles.viewDetailsButton}
          onClick={() => handleSelectSale(row)}
          aria-label={`Ver detalhes da venda número ${row.id}`}
        >
          Ver detalhes
        </button>
      ),
    },
  ];

  const operatorOpt = [
    ...operators.map((operator) => ({
      value: operator.id,
      label: `${operator.firstName} ${operator.lastName}`,
    })),
  ];

  const productOpt = [
    ...products.map((product) => ({
      value: product.id,
      label: product.name,
    })),
  ];

  function handleSelectSale(row) {
    setSelectedSale(row);
    setShowSaleDetailModal(true);
  }
  function showToast(message, type = "info") {
    setToast({ message, type });
  }
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Histórico de vendas</h1>
      </div>

      <div className={styles.filtersCard} role="search">
        <div className={styles.filterField}>
          <label id="periodo-label">Período</label>

          <DateRangeFilter
            range={dateRange}
            onChange={setDateRange}
            labelledBy="periodo-label"
          />
        </div>

        {hasRole("ROLE_ADMIN") && (
          <Select
            text="Operador"
            options={operatorOpt}
            value={selectedOperatorId}
            onChange={(e) => setSelectedOperatorId(e.target.value)}
            aria-label="Filtrar por operador"
          />
        )}

        <Select
          text="Produto"
          options={productOpt}
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          aria-label="Filtrar por produto"
        />

        <div className={styles.filterButtonWrapper}>
          <Button
            text="Filtrar"
            onClick={handleFilter}
            height={40}
            width={110}
          />
        </div>
      </div>

      <div role="status" aria-live="polite" className={styles.srOnly}>
        {totalItems} venda{totalItems !== 1 ? "s" : ""} encontrada{totalItems !== 1 ? "s" : ""} para o filtro aplicado.
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.leftColumn}>
          <div className={styles.card}>
            <div className={styles.cardHeaderRow}>
              <h2>Vendas do período</h2>
              <span className={styles.countBadge}>{totalItems}</span>
            </div>
            <div className={styles.salesTableWrapper}>
              {loadingSales ? (
                <p className={styles.emptyState}>Carregando vendas...</p>
              ) : sales.length === 0 ? (
                <p className={styles.emptyState}>Nenhuma venda encontrada.</p>
              ) : (
                <Table
                  columns={columns}
                  data={sales}
                  captionText={"Vendas do perídodo"}
                  keyExtractor={(row) => row.id}
                />
              )}
            </div>

            <div className={styles.paginationFooter}>
              <span className={styles.paginationInfo}>
                Mostrando {sales.length} de {totalItems} vendas — página {page} de{" "}
                {totalPages}
              </span>
              <div className={styles.paginationActions}>
                <Button
                  text="Anterior"
                  aria-label="Página anterior"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || loadingSales}
                  width={110}
                  height={38}
                  tamButton={13}
                  colorButton="var(--text-mark)"
                  colorHover="var(--text-mark-hover)"
                  colorTitle="var(--text-sidebar)"
                  border="1px solid var(--table-border)"
                />
                <Button
                  text="Próxima"
                  aria-label="Próxima página"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages || loadingSales}
                  width={110}
                  height={38}
                  tamButton={13}
                  colorButton="var(--text-mark)"
                  colorHover="var(--text-mark-hover)"
                  colorTitle="var(--text-sidebar)"
                  border="1px solid var(--table-border)"
                />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.card}>
            <h2>Resumo do período</h2>
            <div className={styles.summaryBlock}>
              <span className={styles.summaryLabel}>Faturamento</span>
              <span className={styles.summaryValue}>
                R$ {totalRevenue.toFixed(2)}
              </span>
            </div>
            <div className={styles.summaryBlock}>
              <span className={styles.summaryLabel}>Itens vendidos</span>
              <span className={styles.summaryValue}>{totalItemsSold}</span>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showSaleDetailModal && (
        <SaleDetailModal
          sale={selectedSale}
          onClose={() => setShowSaleDetailModal(false)}
          onSaleCancelled={handleSaleCancelled}
          showToast={showToast}
        />
      )}
    </div>
  );
}

export default SalesHistory;