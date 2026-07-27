import { useState, useEffect } from "react";
import { Button } from "../../components/Button/Button";
import styles from "./CounterSale.module.css";
import { QuantityStepper } from "../../components/QuantityStepper/QuantityStepper";
import { Toast } from "../../components/Toast/Toast";
import { ConfirmModal } from "../../components/ConfirmModal/ConfirmModal";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

  const PAYMENT_METHOD_LABELS = {
    CASH: "Dinheiro",
    CREDIT_CARD: "Cartão de Crédito",
    DEBIT_CARD: "Cartão de Débito",
    PIX: "PIX",
    };

function CounterSale() {
  const [searchTerm, setSearchTerm] = useState("");
  const [foundProduct, setFoundProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { user } = useAuth();
  const [barcodeInput, setBarcodeInput] = useState("");
  const [barcodeSuggestions, setBarcodeSuggestions] = useState([]);
  const [showBarcodeSuggestions, setShowBarcodeSuggestions] = useState(false);
  const [toast, setToast] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [isLoading, setIsLoading] = useState(false);
  

  useEffect(() => {
    async function loadProducts() {
      try {
        const productsPage = await api.getProducts({ size: 1000 });
        setAllProducts((productsPage?.content ?? []).filter((p) => p.active !== false));
      } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        showToast("Não foi possível carregar os produtos.", "error");
      }
    }
    loadProducts();
  }, []);

  function showToast(message, type = "info") {
    setToast({ message, type });
  }

 async function handleFinalizeSale() {
  if (isLoading) return; // Evita disparos duplos
  if (cartItems.length === 0) {
    showToast("Adicione ao menos um item ao carrinho.", "warning");
    return;
  }
  if (!user?.id) {
    showToast("Não foi possível identificar o operador logado.", "warning");
    return;
  }

  setIsLoading(true);

  try {
    const sale = await api.createSale({
      userId: user.id,
      paymentMethod,
      totalDiscount: 0,
      observation: "",
      items: cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        discount: 0,
      })),
    });

    showToast(`Venda #${sale.id} finalizada com sucesso!`, "success");

    // Limpa o formulário
    setCartItems([]);
    setFoundProduct(null);
    setSearchTerm("");
    setBarcodeInput("");
    setQuantity(1);

    // Opcional: Em vez de recarregar 1000 produtos inteiros via rede,
    // atualize apenas o estoque localmente ou busque apenas os produtos afetados se a API permitir.
    // Se precisar manter a chamada, ela rodará com o botão travado:
    const productsPage = await api.getProducts({ size: 1000 });
    setAllProducts((productsPage?.content ?? []).filter((p) => p.active !== false));

  } catch (error) {
    console.error("Erro ao finalizar venda:", error);
    showToast(error?.message || "Erro ao finalizar a venda. Tente novamente.", "error");
  } finally {
    setIsLoading(false); // Libera o botão novamente
  }
}

  function handleBarcodeChange(e) {
    const value = e.target.value;
    setBarcodeInput(value);

    if (value.trim().length === 0) {
      setBarcodeSuggestions([]);
      setShowBarcodeSuggestions(false);
      return;
    }

    const term = value.trim();
    const matches = allProducts.filter((p) => p.skuCode?.startsWith(term));

    setBarcodeSuggestions(matches.slice(0, 5));
    setShowBarcodeSuggestions(matches.length > 0);

    const exactMatch = allProducts.find((p) => p.skuCode === term);
    if (exactMatch) {
      setFoundProduct(exactMatch);
      setNotFound(false);
      setQuantity(1);
      setShowBarcodeSuggestions(false);
    }
  }

  function handleSelectBarcodeSuggestion(product) {
    setBarcodeInput(product.skuCode);
    setShowBarcodeSuggestions(false);
    setFoundProduct(product);
    setNotFound(false);
    setQuantity(1);
  }

  function handleSearch() {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return;

    setNotFound(false);
    setShowSuggestions(false);

    const product = allProducts.find(
      (p) =>
        p.codInter?.toLowerCase() === term ||
        p.name.toLowerCase().includes(term)
    );

    if (product) {
      setFoundProduct(product);
      setQuantity(1);
    } else {
      setFoundProduct(null);
      setNotFound(true);
    }
  }

  function handleSearchTermChange(e) {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim().length === 0) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const term = value.trim().toLowerCase();
    const matches = allProducts.filter(
      (p) =>
        p.codInter?.toLowerCase().startsWith(term) ||
        p.name.toLowerCase().startsWith(term)
    );

    setSuggestions(matches.slice(0, 5));
    setShowSuggestions(matches.length > 0);
  }

  function handleSelectSuggestion(product) {
    setSearchTerm(product.codInter);
    setShowSuggestions(false);
    setFoundProduct(product);
    setNotFound(false);
    setQuantity(1);
  }

  function handleAddToCart() {
    if (!foundProduct) return;

    const existing = cartItems.find((item) => item.id === foundProduct.id);
    const quantityAlreadyInCart = existing ? existing.quantity : 0;
    const totalRequested = quantityAlreadyInCart + quantity;

    if (totalRequested > foundProduct.stockQuantity) {
      showToast("Estoque insuficiente!", "error");
      return;
    }

    setCartItems((prev) => {
      if (existing) {
        return prev.map((item) =>
          item.id === foundProduct.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...foundProduct, quantity }];
    });

    setFoundProduct(null);
    setSearchTerm("");
    setBarcodeInput("");
  }

  function handleCancelSale() {
    setShowCancelConfirm(true);
  }

  function confirmCancelSale() {
    setSearchTerm("");
    setBarcodeInput("");
    setFoundProduct(null);
    setNotFound(false);
    setQuantity(1);
    setCartItems([]);
    setShowCancelConfirm(false);
  }

  function handleClearProduct() {
    setFoundProduct(null);
    setSearchTerm("");
    setBarcodeInput("");
    setNotFound(false);
    setQuantity(1);
  }

  function handleRemoveFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }

  const cartQuantityForFoundProduct = foundProduct
  ? cartItems.find((item) => item.id === foundProduct.id)?.quantity ?? 0
  : 0;

  const availableStock = foundProduct
  ? foundProduct.stockQuantity - cartQuantityForFoundProduct
  : 0;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const total = subtotal;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Venda balcão</h1>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.leftColumn}>
          <div className={styles.card}>
            <h2>Consulta de produto</h2>
            <label htmlFor="barcode">Código de barras</label>
            <div className={styles.searchWrapper}>
              <div className={styles.searchRow}>
                <input
                  id="barcode"
                  type="text"
                  value={barcodeInput}
                  onChange={handleBarcodeChange}
                  maxLength={32}
                  onBlur={() => setTimeout(() => setShowBarcodeSuggestions(false), 150)}
                  placeholder="Ex: 7891234567890"
                  autoComplete="off"
                />
              </div>

              {showBarcodeSuggestions && (
                <ul className={styles.suggestionsList} role="listbox" aria-label="Sugestões de produtos por código de barras">
                  {barcodeSuggestions.map((product) => (
                    <li
                      key={product.id}
                      onClick={() => handleSelectBarcodeSuggestion(product)}
                      className={styles.suggestionItem}
                      role="option"
                      aria-selected="false"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSelectBarcodeSuggestion(product);
                      }}
                    >
                      <span className={styles.suggestionName}>{product.name}</span>
                      <span className={styles.suggestionId}>{product.skuCode}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label htmlFor="busca">Identificador ou nome</label>
            <div className={styles.searchWrapper}>
              <div className={styles.searchRow}>
                <input
                  id="busca"
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchTermChange}
                  onFocus={() =>
                    searchTerm && setShowSuggestions(suggestions.length > 0)
                  }
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder="Ex: PST-1020"
                  autoComplete="off"
                />
                <div className={styles.consultarWrapper}>
                  <Button
                    text="Consultar"
                    onClick={handleSearch}
                    width={110}
                    height={40}
                    tamButton={14}
                  />
                </div>
              </div>

              {showSuggestions && (
                <ul className={styles.suggestionsList} role="listbox" aria-label="Sugestões de produtos por nome ou código">
                  {suggestions.map((product) => (
                    <li
                      key={product.id}
                      onClick={() => handleSelectSuggestion(product)}
                      className={styles.suggestionItem}
                      role="option"
                      aria-selected="false"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSelectSuggestion(product);
                      }}
                    >
                      <span className={styles.suggestionName}>{product.name}</span>
                      <span className={styles.suggestionId}>{product.codInter}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div aria-live="polite" aria-atomic="true">
              {foundProduct && (
                <div className={styles.resultFound}>
                  <span className={styles.badgeOk}>OK</span>
                  <div className={styles.resultInfo}>
                    <span>{foundProduct.name} disponível</span>
                    <span>
                      {foundProduct.codInter} • Part Number: {foundProduct.partNumber} • OEM: {foundProduct.oem}
                    </span>
                    <span>
                      Saldo atual: {foundProduct.stockQuantity} unidades • preço R$ {Number(foundProduct.price).toFixed(2)}
                    </span>
                  </div>

                  <div className={styles.resultActions}>
                    <div className={styles.quantityBox}>
                      <label htmlFor="quantidade-input">Quantidade</label>
                    <div className={styles.quantityStepperWrapper}>
                      <QuantityStepper
                        id="quantidade-input"
                        value={quantity}
                        onChange={setQuantity}
                        min={1}
                        max={foundProduct.stockQuantity}
                      />
                    </div>
                  </div>
                    <div className={styles.actionButtons}>
                      <div className={styles.addButtonWrapper}>
                        <Button
                          text="Adicionar"
                          onClick={handleAddToCart}
                          width={110}
                          height={38}
                          tamButton={14}
                          colorButton="#0f9d78"
                        />
                      </div>
                      <div className={styles.removeButtonWrapper}>
                        <Button
                          text="Remover"
                          onClick={handleClearProduct}
                          width={110}
                          height={38}
                          tamButton={14}
                          colorButton="#c0392b"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {notFound && (
                <div className={styles.resultNotFound}>
                  <span className={styles.badgeError}>X</span>
                  <span>Produto não encontrado</span>
                </div>
              )}
            </div>
          </div>

          <div className={styles.card}>
            <h2>Produtos selecionados</h2>
            <div className={styles.tableWrapper} aria-live="polite" aria-atomic="false">
              <table className={styles.itemsTable} aria-label="Itens adicionados na venda atual">
                <caption className="srOnly">Produto selecioando</caption>
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Qtd</th>
                    <th scope="col">Unitário</th>
                    <th scope="col">Total</th>
                    <th scope="col" className={styles.actionColumn}>
                      <span className={styles.srOnly}>Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.length === 0 ? (
                    <tr>
                      <td colSpan={5} className={styles.emptyState}>
                        Nenhum produto adicionado ainda
                      </td>
                    </tr>
                  ) : (
                    cartItems.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>R$ {Number(item.price).toFixed(2)}</td>
                        <td>R$ {(Number(item.price) * item.quantity).toFixed(2)}</td>
                        <td className={styles.actionColumn}>
                          <button
                            type="button"
                            className={styles.removeItemButton}
                            onClick={() => handleRemoveFromCart(item.id)}
                            aria-label={`Remover ${item.name} do carrinho`}
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className={styles.rightColumn}>
            <div className={styles.card}>
              <h2>Forma de pagamento</h2>
              <select
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={styles.paymentMethodSelect}
                aria-label="Forma de pagamento"
              >
                {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

          <div className={styles.card}>
            <h2>Resumo da venda</h2>

            <div className={styles.totals}>
              <div>
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              <div>
                <span>Desconto</span>
                <span>R$ 0,00</span>
              </div>
              <div className={styles.totalRow}>
                <span>Total</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
            </div>

            <div className={`${styles.fullWidthButton} ${styles.finalizarWrapper}`}>
              <Button
                text={isLoading ? "Finalizando..." : "Finalizar venda"}
                onClick={handleFinalizeSale}
                disabled={isLoading || cartItems.length === 0}
                height={48}
                tamButton={16}
              />
            </div>

            <div className={styles.fullWidthButton}>
              <Button
                text="Cancelar atendimento"
                onClick={handleCancelSale}
                height={48}
                tamButton={16}
                colorButton="transparent"
                colorTitle="var(--error-color)"
                colorHover=""
                border="1px solid var(--error-color)"
              />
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

      {showCancelConfirm && (
        <ConfirmModal
          message="Tem certeza que deseja cancelar o atendimento? Todos os itens serão perdidos."
          onConfirm={confirmCancelSale}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}
    </div>
  );
}

export default CounterSale;