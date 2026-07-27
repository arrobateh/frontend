import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { FiPlus, FiSearch, FiUpload } from "react-icons/fi";
import { Table } from "../../components/Table/Table";
import { Button } from "../../components/Button/Button";
import { Toast } from "../../components/Toast/Toast";
import { ConfirmModal } from "../../components/ConfirmModal/ConfirmModal";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

import styles from "./Product.module.css";

const PAGE_SIZE = 5;
const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_FETCH_SIZE = 1000;

const SORT_OPTIONS = [
  { value: "stock-asc", label: "Menor estoque" },
  { value: "stock-desc", label: "Maior estoque" },
  { value: "name-asc", label: "Nome (A-Z)" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
];

const SORT_PARAM = {
  "stock-asc": "stockQuantity,asc",
  "stock-desc": "stockQuantity,desc",
  "name-asc": "name,asc",
  "price-asc": "price,asc",
  "price-desc": "price,desc",
};

function formatPrice(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function normalizeProduct(product) {
  return {
    id: product.id,
    code: product.codInter ?? "",
    name: product.name ?? "",
    price: product.price ?? 0,
    stock: product.stockQuantity ?? 0,
    minStock: product.minStockQuantity ?? 0,
    active: product.active,
  };
}

/**
 * Assim como a tela de venda balcão (CounterSale), a busca aqui é feita
 * no front-end: carregamos um lote de produtos e filtramos localmente.
 *
 * Nome: substring (contém), pra achar por qualquer parte da descrição.
 * Código interno e SKU: prefixo (começa com), pra não misturar códigos
 * que só têm um dígito em comum no meio (ex: buscar "8" deve achar
 * "834556" mas não "1234583").
 */
function matchesSearchTerm(product, term) {
  const name = product.name?.toLowerCase() ?? "";
  const codInter = product.codInter?.toLowerCase() ?? "";
  const skuCode = product.skuCode?.toLowerCase() ?? "";

  return (
    name.includes(term) ||
    codInter.startsWith(term) ||
    skuCode.startsWith(term)
  );
}

function matchesStatusFilter(product, statusFilter) {
  if (statusFilter === "active") return product.active === true;
  if (statusFilter === "inactive") return product.active === false;
  return true; // "all"
}

function Product() {

  const { hasRole } = useAuth();

  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("stock-asc");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [selectedId, setSelectedId] = useState(null);
  const [statusChangingId, setStatusChangingId] = useState(null);
  const [productToDeactivate, setProductToDeactivate] = useState(null);

  const [showExcelPanel, setShowExcelPanel] = useState(false);

  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockQty, setStockQty] = useState(1);
  const [stockLoading, setStockLoading] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  // Debounce: só atualiza o termo usado na busca 350ms depois que o usuário parar de digitar.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Evita que uma resposta antiga (de uma busca já ultrapassada) sobrescreva
  // o resultado de uma busca mais recente, caso as respostas cheguem fora de ordem.
  const requestIdRef = useRef(0);

  const loadProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const term = search.trim().toLowerCase();
      const needsClientFiltering = !!term || statusFilter !== "all";

      let items;
      let totalPagesResult;
      let totalItemsResult;

      if (!needsClientFiltering) {
        const data = await api.getProducts({
          page: page - 1,
          size: PAGE_SIZE,
          sort: SORT_PARAM[sortBy],
        });
        items = data?.content ?? [];
        totalPagesResult = data?.totalPages || 1;
        totalItemsResult = data?.totalElements ?? items.length;
      } else {
        // Igual à tela de venda balcão: carrega um lote grande e filtra
        // no front por nome, código interno, SKU e/ou status (ativo/inativo),
        // depois pagina o resultado já filtrado.
        const data = await api.getProducts({
          size: SEARCH_FETCH_SIZE,
          sort: SORT_PARAM[sortBy],
        });
        const all = data?.content ?? [];
        const filtered = all.filter(
          (p) =>
            (!term || matchesSearchTerm(p, term)) &&
            matchesStatusFilter(p, statusFilter)
        );

        totalItemsResult = filtered.length;
        totalPagesResult = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

        const start = (page - 1) * PAGE_SIZE;
        items = filtered.slice(start, start + PAGE_SIZE);
      }

      // Ignora essa resposta se já existe uma busca mais recente em andamento
      if (requestId !== requestIdRef.current) return;

      setProducts(items.map(normalizeProduct));
      setTotalPages(totalPagesResult);
      setTotalItems(totalItemsResult);
    } catch {
      if (requestId !== requestIdRef.current) return;
      showToast("Não foi possível carregar o catálogo de produtos.", "error");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [page, search, sortBy, statusFilter, showToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, sortBy, statusFilter]);

  const selectedProduct = useMemo(() => {
    if (!products.length) return null;
    return products.find((p) => p.id === selectedId) || products[0];
  }, [products, selectedId]);

  const handleEdit = useCallback(
    (product) => {
      navigate(`/product/add?id=${encodeURIComponent(product.id)}`);
    },
    [navigate]
  );

  const handleToggleStatus = useCallback((product) => {
    if (product.active) {
      // Desativar exige confirmação, já que o produto some das vendas.
      setProductToDeactivate(product);
      return;
    }
    // Ativar não precisa de confirmação.
    applyStatusChange(product, true);
  }, []);

  const applyStatusChange = useCallback(
    async (product, active) => {
      setStatusChangingId(product.id);
      try {
        await api.changeProductStatus(product.id, active);
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, active } : p))
        );
        showToast(
          active
            ? "Produto ativado com sucesso!"
            : "Produto desativado com sucesso!",
          "success"
        );
      } catch {
        showToast(
          "Não foi possível alterar o status do produto. Tente novamente.",
          "error"
        );
      } finally {
        setStatusChangingId(null);
      }
    },
    [showToast]
  );

  const handleConfirmDeactivate = useCallback(async () => {
    const product = productToDeactivate;
    if (!product) return;

    setProductToDeactivate(null);
    await applyStatusChange(product, false);
  }, [productToDeactivate, applyStatusChange]);

  const handleOpenStockModal = useCallback(() => {
    setStockQty(1);
    setStockModalOpen(true);
  }, []);

  const handleConfirmStockEntrada = useCallback(async () => {
    if (!selectedProduct) return;
    const qty = Number(stockQty);
    if (!qty || qty < 1) return;

    setStockLoading(true);
    try {
      await api.stockEntrada(selectedProduct.id, qty);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === selectedProduct.id ? { ...p, stock: p.stock + qty } : p
        )
      );
      setStockModalOpen(false);
      showToast(`Entrada de ${qty} un. registrada com sucesso!`, "success");
    } catch {
      showToast("Não foi possível registrar a entrada. Tente novamente.", "error");
    } finally {
      setStockLoading(false);
    }
  }, [selectedProduct, stockQty, showToast]);

  const columns = useMemo(() => {
    const baseColumns = [
      { key: "code", label: "Código" },
      {
        key: "name",
        label: "Produto",
        render: (row) => <span className={styles.productName}>{row.name}</span>,
      },
      {
        key: "price",
        label: "Preço",
        render: (row) => formatPrice(row.price),
      },
      { key: "stock", label: "Qtd." },
    ];

    // Só o admin recebe produtos desativados do backend, então só ele
    // precisa desse indicativo visual pra diferenciar ativo/inativo na lista.
    if (hasRole("ROLE_ADMIN")) {
      baseColumns.push({
        key: "status",
        label: "Status",
        render: (row) =>
          row.active ? (
            <span className={styles.activeBadge}>Ativo</span>
          ) : (
            <span className={styles.inactiveBadge}>Inativo</span>
          ),
      });
    }

    return baseColumns;
  }, [hasRole]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowExcelPanel(false);
      }
    };

    if (showExcelPanel) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showExcelPanel]);

  return (
    < >
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>Produtos e estoque</h1>
          </div>
          <div className={styles.actionGroup}>
            <Button
              title="Importar/Exportar"
              text={'Importar planilha'}
              icon={FiUpload}
              onClick={() => navigate("/excel")}
              width={190}
              height={40}
              tamButton={14}
            />
            <Button
              text="Adicionar produto"
              icon={FiPlus}
              onClick={() => navigate("/product/add")}
              width={190}
              height={40}
              tamButton={14}
              colorButton="var(--text-mark)"
              colorHover="var(--text-mark-hover)"
            />
          </div>
        </div>


        <div className={styles.filtersCard}>
          <div className={styles.filterField}>
            <label htmlFor="busca">Busca</label>
            <div className={styles.searchInput}>
              <FiSearch size={16} className={styles.searchIcon} />
              <input
                id="busca"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="PST-1020, pastilha, 7891234567890..."
              />
            </div>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="ordenar">Ordenar por</label>
            <select
              id="ordenar"
              value={statusFilter !== "all" ? `status-${statusFilter}` : sortBy}
              onChange={(e) => {
                const { value } = e.target;
                if (value.startsWith("status-")) {
                  setStatusFilter(value.replace("status-", ""));
                } else {
                  setStatusFilter("all");
                  setSortBy(value);
                }
              }}
            >
              <optgroup label="Ordenar por">
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
              {hasRole("ROLE_ADMIN") && (
                <optgroup label="Status">
                  <option value="status-active">Ativos</option>
                  <option value="status-inactive">Inativos</option>
                </optgroup>
              )}
            </select>
          </div>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2>Catálogo cadastrado</h2>
              <span className={styles.countBadge}>
                {totalItems} {totalItems === 1 ? "item" : "itens"}
              </span>
            </div>

            {loading ? (
              <p className={styles.emptyState}>Carregando produtos...</p>
            ) : products.length === 0 ? (
              <p className={styles.emptyState}>Nenhum produto encontrado.</p>
            ) : (
              <Table
                columns={columns}
                data={products}
                onRowClick={(row) => setSelectedId(row.id)}
                keyExtractor={(row) => row.id}
                captionText="Tabela de produtos e estoque"
              />
            )}

            <div className={styles.paginationFooter}>
              <span className={styles.paginationInfo}>
                Mostrando {products.length} de {totalItems} produtos — página {page} de {totalPages}
              </span>
              <div className={styles.paginationActions}>
                <Button
                  text="Anterior"
                  aria-label="Página anterior"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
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
                  disabled={page === totalPages}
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

          <div className={styles.previewCardWrapper}>
            <h2>Detalhe rápido</h2>

            {selectedProduct ? (
              <div className={styles.previewContainer}>
                <div className={styles.previewCard}>
                  {hasRole("ROLE_ADMIN") && (
                    <span
                      className={
                        selectedProduct.active ? styles.activeBadge : styles.inactiveBadge
                      }
                    >
                      {selectedProduct.active ? "Ativo" : "Inativo"}
                    </span>
                  )}
                  <p className={styles.previewName}>{selectedProduct.name}</p>
                  <p className={styles.previewMeta}>{selectedProduct.code}</p>

                  <div className={styles.previewStats}>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Preço</span>
                      <span className={`${styles.previewStatValue} ${styles.previewPrice}`}>
                        {formatPrice(selectedProduct.price)}
                      </span>
                    </div>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Saldo</span>
                      <span className={`${styles.previewStatValue} ${styles.previewQty}`}>
                        {selectedProduct.stock} un.
                      </span>
                    </div>
                    <div className={styles.previewStat}>
                      <span className={styles.previewStatLabel}>Mínimo</span>
                      <span className={styles.previewStatValue}>
                        {selectedProduct.minStock ?? 0} un.
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.detailActions}>
                  <Button
                    text="Registrar entrada"
                    onClick={handleOpenStockModal}
                    width="100%"
                    height={42}
                    tamButton={14}
                    colorButton="var(--secondary-color)"
                    colorHover="var(--secondary-color-hover)"
                    colorTitle="var(--text-sidebar)"
                  />
                  <Button
                    text="Editar cadastro"
                    onClick={() => handleEdit(selectedProduct)}
                    width="100%"
                    height={42}
                    tamButton={14}
                    colorButton="var(--primary-color)"
                    colorHover="var(--primary-color-hover)"
                  />
                  {hasRole("ROLE_ADMIN") && (
                    <Button
                      text={
                        statusChangingId === selectedProduct.id
                          ? "Salvando..."
                          : selectedProduct.active
                          ? "Desativar produto"
                          : "Ativar produto"
                      }
                      onClick={() => handleToggleStatus(selectedProduct)}
                      width="100%"
                      height={42}
                      tamButton={14}
                      colorButton={
                        selectedProduct.active ? "transparent" : "var(--success-color)"
                      }
                      colorTitle={
                        selectedProduct.active ? "var(--error-color)" : "var(--text-sidebar)"
                      }
                      border={
                        selectedProduct.active ? "1px solid var(--error-color)" : undefined
                      }
                      colorHover={
                        selectedProduct.active
                          ? "var(--primary-bg-hover)"
                          : "var(--success-color-hover)"
                      }
                      disabled={statusChangingId === selectedProduct.id}
                    />
                  )}
                </div>
              </div>
            ) : (
              <p className={styles.previewEmpty}>
                Selecione um produto na lista para ver os detalhes.
              </p>
            )}
          </div>
        </div>

      </div>

      {stockModalOpen && selectedProduct && createPortal(
        <div className={styles.stockModalOverlay} onClick={() => setStockModalOpen(false)}>
          <div className={styles.stockModal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.stockModalTitle}>Registrar entrada</h3>
            <p className={styles.stockModalProduct}>{selectedProduct.name}</p>
            <p className={styles.stockModalMeta}>Código: {selectedProduct.code}</p>
            <div className={styles.stockModalField}>
              <label htmlFor="stockQtyInput">Quantidade a adicionar</label>
              <input
                id="stockQtyInput"
                type="number"
                min={1}
                max={9999}
                value={stockQty}
                onChange={(e) => setStockQty(Math.max(1, parseInt(e.target.value) || 1))}
                className={styles.stockQtyInput}
              />
            </div>
            <div className={styles.stockModalActions}>
              <Button
                text="Cancelar"
                onClick={() => setStockModalOpen(false)}
                width="100%"
                height={40}
                tamButton={14}
                colorButton="transparent"
                colorHover="var(--primary-bg-hover)"
                colorTitle="var(--text-color)"
                border="1px solid var(--table-border)"
                disabled={stockLoading}
              />
              <Button
                text={stockLoading ? "Salvando..." : "Confirmar"}
                onClick={handleConfirmStockEntrada}
                width="100%"
                height={40}
                tamButton={14}
                colorButton="var(--primary-color)"
                colorHover="var(--primary-color-hover)"
                disabled={stockLoading}
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {toast && createPortal(
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />,
        document.body
      )}

      {productToDeactivate && createPortal(
        <ConfirmModal
          message={`Tem certeza que deseja desativar "${productToDeactivate.name}" (${productToDeactivate.code})? Ele deixará de aparecer para venda.`}
          confirmLabel="Desativar"
          cancelLabel="Cancelar"
          onConfirm={handleConfirmDeactivate}
          onCancel={() => setProductToDeactivate(null)}
        />,
        document.body
      )}
    </>
  );
}

export default Product;