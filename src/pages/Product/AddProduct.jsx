import { useState, useCallback, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Input } from "../../components/Input/Input";
import { Button } from "../../components/Button/Button";
import { Toast } from "../../components/Toast/Toast";
import { QuantityStepper } from "../../components/QuantityStepper/QuantityStepper";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./AddProduct.module.css";

const INITIAL_FORM = {
  codInter: "",
  name: "",
  skuCode: "",
  oem: "",
  partNumber: "",
  priceDisplay: "",
  stockQuantity: 0,
  minStockQuantity: 0,
  description: "",
  isActive: true,
};

const MAX_QUANTITY = 9999;

function formatPriceDisplay(value) {
  const cents = Math.round(Number(value) * 100);
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Aplica a máscara do código interno: 3 letras + "-" + até 4 números
 * Ex: "PST-1020"
 */
function applyCodInterMask(raw) {
  const onlyAlphaNum = raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

  const letters = onlyAlphaNum.slice(0, 3).replace(/[^A-Z]/g, "");
  const digits = onlyAlphaNum.slice(0, onlyAlphaNum.length)
    .replace(/[^0-9]/g, "")
    .slice(0, 4);

  // Extrai letras e dígitos separadamente da string original alphanumeric
  let lettersOnly = "";
  let digitsOnly = "";
  for (const char of onlyAlphaNum) {
    if (/[A-Z]/.test(char) && lettersOnly.length < 3) lettersOnly += char;
    else if (/[0-9]/.test(char) && digitsOnly.length < 4) digitsOnly += char;
  }

  if (lettersOnly.length === 0) return "";
  if (lettersOnly.length < 3) return lettersOnly;
  if (digitsOnly.length === 0) return `${lettersOnly}-`;
  return `${lettersOnly}-${digitsOnly}`;
}

function useProductForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  const priceValue = useMemo(() => {
    return Number(form.priceDisplay.replace(/\./g, "").replace(",", ".")) || 0;
  }, [form.priceDisplay]);

  const setField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const handleChange = useCallback(
    (field) => (e) => setField(field, e.target.value),
    [setField],
  );

  const handleCodInterChange = useCallback(
    (e) => {
      const masked = applyCodInterMask(e.target.value);
      setField("codInter", masked);
    },
    [setField],
  );

  const handlePriceChange = useCallback(
    (e) => {
      const digits = e.target.value.replace(/\D/g, "");
      const cents = parseInt(digits || "0", 10);
      const formatted = (cents / 100).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      setField("priceDisplay", formatted);
    },
    [setField],
  );

  const handleStepperChange = useCallback(
    (field) => (value) => setField(field, value),
    [setField],
  );

  const validate = useCallback(() => {
    const newErrors = {};

    if (!form.codInter.trim()) {
      newErrors.codInter = "Informe o identificador da peça.";
    } else if (!/^[A-Z]{3}-\d{4}$/.test(form.codInter.trim())) {
      newErrors.codInter = "O código interno deve seguir o formato AAA-0000.";
    }

    if (!form.name.trim()) newErrors.name = "Informe o nome da peça.";
    if (!priceValue) newErrors.priceDisplay = "Informe um preço válido.";

    if (!form.skuCode.trim()) {
      newErrors.skuCode = "Informe o código de barras da embalagem.";
    } else if (form.skuCode.trim().length > 32) {
      newErrors.skuCode = "O código de barras deve ter no máximo 32 caracteres.";
    }

    if (!form.partNumber.trim()) newErrors.partNumber = "Informe o código do fabricante da peça.";
    if (!form.oem.trim()) newErrors.oem = "Informe o código original da montadora.";

    const isValidQty = (v) =>
      v !== "" && v !== null && Number(v) >= 0 && Number.isInteger(Number(v));

    if (!isValidQty(form.stockQuantity)) newErrors.stockQuantity = "Informe uma quantidade válida.";
    if (!isValidQty(form.minStockQuantity)) newErrors.minStockQuantity = "Estoque mínimo inválido.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, priceValue]);

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setErrors({});
  }, []);

  const loadForm = useCallback((product) => {
    setForm({
      codInter: product.codInter ?? "",
      name: product.name ?? "",
      skuCode: product.skuCode ?? "",
      oem: product.oem ?? "",
      partNumber: product.partNumber ?? "",
      priceDisplay: formatPriceDisplay(product.price ?? 0),
      stockQuantity: product.stockQuantity ?? 0,
      minStockQuantity: product.minStockQuantity ?? 0,
      description: product.description ?? "",
      isActive: product.active ?? true,
    });
    setErrors({});
  }, []);

  return {
    form,
    errors,
    setErrors,
    priceValue,
    handleChange,
    handleCodInterChange,
    handlePriceChange,
    handleStepperChange,
    validate,
    resetForm,
    loadForm,
  };
}

function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("id");
  const isEditing = Boolean(editId);

  const { hasRole } = useAuth();
  const canEditCodInter = !isEditing || hasRole("ROLE_ADMIN");

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "error") => {
    setToast({ message, type });
  }, []);

  const {
    form,
    errors,
    setErrors,
    priceValue,
    handleChange,
    handleCodInterChange,
    handlePriceChange,
    handleStepperChange,
    validate,
    resetForm,
    loadForm,
  } = useProductForm();

  useEffect(() => {
    if (!isEditing) return;

    let cancelled = false;

    api.getProductById(editId).then((product) => {
      if (!cancelled) loadForm(product);
    }).catch(() => {
      if (!cancelled) showToast("Não foi possível carregar o produto.", "error");
    });

    return () => { cancelled = true; };
  }, [editId, isEditing, loadForm, showToast]);

  const handleSave = useCallback(async () => {
    if (!validate()) {
      showToast("Corrija os campos destacados antes de salvar.", "warning");
      return;
    }

    const payload = {
      codInter: form.codInter.trim(),
      name: form.name.trim(),
      skuCode: form.skuCode.trim(),
      oem: form.oem.trim(),
      partNumber: form.partNumber.trim(),
      description: form.description.trim(),
      price: priceValue,
      stockQuantity: Number(form.stockQuantity),
      minStockQuantity: Number(form.minStockQuantity),
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (isEditing) {
        await api.updateProduct(editId, payload);
      } else {
        await api.createProduct(payload);
      }
      navigate("/product");
    } catch (err) {
      const message = err?.message ?? "";

      // Conflito de campo único (HTTP 409) — aponta o campo exato com erro
      if (err?.status === 409) {
        if (message.toLowerCase().includes("código interno") || message.toLowerCase().includes("cod_inter")) {
          setErrors((prev) => ({ ...prev, codInter: "Este código interno já está em uso." }));
          showToast("Código interno já cadastrado para outro produto.", "error");
        } else if (message.toLowerCase().includes("sku") || message.toLowerCase().includes("código de barras")) {
          setErrors((prev) => ({ ...prev, skuCode: "Este código de barras já está em uso." }));
          showToast("Código de barras já cadastrado para outro produto.", "error");
        } else if (message.toLowerCase().includes("part number") || message.toLowerCase().includes("partnumber")) {
          setErrors((prev) => ({ ...prev, partNumber: "Este código do fabricante já está em uso." }));
          showToast("Código original da montadora já cadastrado para outro produto.", "error");
        } else {
          showToast(message || "Conflito de dados. Verifique os campos.", "error");
        }
      } else if (err?.status === 400) {
        showToast(message || "Dados inválidos. Verifique os campos e tente novamente.", "error");
      } else if (err?.status === 403) {
        showToast("Você não tem permissão para realizar esta ação.", "error");
      } else if (err?.status === 404) {
        showToast("Produto não encontrado. Ele pode ter sido removido.", "error");
      } else {
        showToast("Não foi possível salvar o produto. Tente novamente.", "error");
      }
    } finally {
      setSaving(false);
    }
  }, [form, priceValue, validate, navigate, isEditing, editId, showToast, setErrors]);

  const hasPreview = Boolean(form.name.trim() || form.codInter.trim());

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>{isEditing ? "Editar peça automotiva" : "Cadastrar peça automotiva"}</h1>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.card}>
          <h2>Identificação</h2>
          <div className={styles.formGrid}>
            <div className={`${styles.fieldWrapper}${errors.codInter ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Código interno'}
                value={form.codInter}
                onChange={handleCodInterChange}
                placeholder="PST-1020"
                error={errors.codInter}
                disabled={!canEditCodInter}
                maxLength={8}
              />
              {errors.codInter && <span className={styles.fieldErrorMsg}>{errors.codInter}</span>}
              {isEditing && !canEditCodInter && (
                <span className={styles.fieldHint}>
                  Apenas administradores podem alterar o código interno.
                </span>
              )}
            </div>

            <div className={`${styles.fieldWrapper}${errors.name ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Nome exibido no catálogo'}
                value={form.name}
                onChange={handleChange("name")}
                placeholder="Pastilha freio dianteira"
                error={errors.name}
              />
              {errors.name && <span className={styles.fieldErrorMsg}>{errors.name}</span>}
            </div>
          </div>

          <h2 className={styles.sectionTitle}>Códigos técnicos</h2>
          <div className={styles.formGrid}>
            <div className={`${styles.fieldWrapper}${errors.skuCode ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Código de barras da embalagem'}
                value={form.skuCode}
                onChange={handleChange("skuCode")}
                placeholder="7891234567890"
                error={errors.skuCode}
                maxLength={32}
              />
              {errors.skuCode && <span className={styles.fieldErrorMsg}>{errors.skuCode}</span>}
            </div>

            <div className={`${styles.fieldWrapper}${errors.oem ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Código original da montadora'}
                value={form.oem}
                onChange={handleChange("oem")}
                placeholder="GM 93388765"
                error={errors.oem}
              />
              {errors.oem && <span className={styles.fieldErrorMsg}>{errors.oem}</span>}
            </div>

            <div className={`${styles.fieldWrapper}${errors.partNumber ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Código do fabricante da peça'}
                value={form.partNumber}
                onChange={handleChange("partNumber")}
                placeholder="FDB1234"
                error={errors.partNumber}
              />
              {errors.partNumber && <span className={styles.fieldErrorMsg}>{errors.partNumber}</span>}
            </div>
          </div>

          <h2 className={styles.sectionTitle}>Preço e estoque</h2>
          <div className={styles.priceStockGrid}>
            <div className={`${styles.fieldWrapper}${errors.priceDisplay ? ` ${styles.fieldError}` : ""}`}>
              <Input
                text={'Valor de venda ao cliente'}
                value={form.priceDisplay}
                onChange={handlePriceChange}
                placeholder="0,00"
                inputMode="numeric"
                error={errors.priceDisplay}
              />
              {errors.priceDisplay && <span className={styles.fieldErrorMsg}>{errors.priceDisplay}</span>}
            </div>

            <div className={styles.quantityField}>
              <QuantityStepper
                text={'Quantidade'}
                value={form.stockQuantity}
                onChange={handleStepperChange("stockQuantity")}
                min={0}
                max={MAX_QUANTITY}
              />
              {errors.stockQuantity && (
                <span className={styles.quantityError}>{errors.stockQuantity}</span>
              )}
            </div>

            <div className={styles.quantityField}>
              <QuantityStepper
                              text={'Estoque mínimo'}
                value={form.minStockQuantity}
                onChange={handleStepperChange("minStockQuantity")}
                min={0}
                max={MAX_QUANTITY}
              />
              {errors.minStockQuantity && (
                <span className={styles.quantityError}>{errors.minStockQuantity}</span>
              )}
            </div>
          </div>

          <h2 className={styles.sectionTitle}>Descrição</h2>
          <div className={styles.fieldWrapper}>
            <Input
              text={'Características, observações ou detalhes de instalação'}
              as="textarea"
              rows={2}
              className={styles.textarea}
              value={form.description}
              onChange={handleChange("description")}
              placeholder="Descreva características, observações ou detalhes relevantes da peça."
            />
          </div>

          <div className={styles.footer}>
            <p className={styles.footerHint}>
              {isEditing
                ? "As alterações serão refletidas imediatamente no catálogo."
                : "Após salvar, o produto aparece na listagem e fica disponível."}
            </p>
            <div className={styles.actionGroup}>
              {!isEditing && (
                <Button
                  text="Limpar"
                  onClick={() => { resetForm(); }}
                  width={100}
                  height={40}
                  tamButton={14}
                  colorButton="transparent"
                  colorHover="var(--primary-bg-hover)"
                  colorTitle="var(--text-color)"
                  border="1px solid var(--table-border)"
                />
              )}
              <Button
                text="Cancelar"
                onClick={() => navigate("/product")}
                width={110}
                height={40}
                tamButton={14}
                colorButton="transparent"
                colorHover="var(--primary-bg-hover)"
                colorTitle="var(--text-color)"
                border="1px solid var(--table-border)"
              />
              <Button
                text={saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Salvar produto"}
                onClick={handleSave}
                width={160}
                height={40}
                tamButton={14}
                colorButton="var(--success-color)"
                colorHover="var(--success-color-hover)"
                disabled={saving}
              />
            </div>
          </div>
        </div>

        <div className={styles.previewCardWrapper}>
          <h2>Prévia no catálogo</h2>
          {hasPreview ? (
            <div className={styles.previewContainer}>
              <span className={styles.previewBadge}>
                {isEditing ? "Editando" : "Novo cadastro"}
              </span>
              <div className={styles.previewCard}>
                <p className={styles.previewName}>{form.name || "Nome da peça"}</p>
                <p className={styles.previewMeta}>{form.codInter}</p>

                {(form.skuCode || form.oem || form.partNumber) && (
                  <div className={styles.previewCodes}>
                    {form.skuCode && <span><strong>SK:</strong> {form.skuCode}</span>}
                    {form.oem && <span><strong>OEM:</strong> {form.oem}</span>}
                    {form.partNumber && <span><strong>PN:</strong> {form.partNumber}</span>}
                  </div>
                )}

                <div className={styles.previewStats}>
                  <div className={styles.previewStat}>
                    <span className={styles.previewStatLabel}>Preço</span>
                    <span className={`${styles.previewStatValue} ${styles.previewPrice}`}>
                      R$ {form.priceDisplay || "0,00"}
                    </span>
                  </div>
                  <div className={styles.previewStat}>
                    <span className={styles.previewStatLabel}>Qtd.</span>
                    <span className={`${styles.previewStatValue} ${styles.previewQty}`}>
                      {form.stockQuantity || 0} un.
                    </span>
                  </div>
                </div>

                {form.description.trim() && (
                  <p className={styles.previewDescription}>{form.description}</p>
                )}
              </div>
            </div>
          ) : (
            <p className={styles.previewEmpty}>
              Preencha os dados obrigatórios para visualizar a prévia.
            </p>
          )}
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default AddProduct;