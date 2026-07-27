import { useCallback, useRef, useState } from "react";
import { FiDownload, FiUpload, FiFile, FiX } from "react-icons/fi";
import { Button } from "../../components/Button/Button";
import { Toast } from "../../components/Toast/Toast";
import { api } from "../../services/api.js";
import styles from "./ExcelImportExport.module.css";
import { useNavigate } from "react-router-dom";

const TABS = [
    { key: "cadastro", label: "Cadastro de Produtos" },
    { key: "inventario", label: "Inventario" },
];

function ExcelImportExport({ onImportSuccess }) {
    const [activeTab, setActiveTab] = useState("cadastro");
    const [selectedFile, setSelectedFile] = useState(null);
    const [importing, setImporting] = useState(false);
    const [result, setResult] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [toast, setToast] = useState(null);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const showToast = useCallback((message, type = "info") => {
        setToast({ message, type });
    }, []);

    const handleFileSelect = useCallback((e) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setResult(null);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            setSelectedFile(file);
            setResult(null);
        }
    }, []);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setDragging(false);
    }, []);

    const clearSelection = useCallback(() => {
        setSelectedFile(null);
        setResult(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, []);

    const handleDownloadTemplate = useCallback(async () => {
        try {
            if (activeTab === "cadastro") {
                await api.downloadProductTemplate();
            } else {
                await api.downloadInventoryTemplate();
            }
        } catch {
            showToast("Não foi possível baixar o template.", "error");
        }
    }, [activeTab, showToast]);

    const handleExportProducts = useCallback(async () => {
        try {
            await api.exportProducts();
        } catch {
            showToast("Não foi possível exportar os produtos.", "error");
        }
    }, [showToast]);

    const handleImport = useCallback(async () => {
        if (!selectedFile) return;

        setImporting(true);
        setResult(null);

        try {
            let response;
            if (activeTab === "cadastro") {
                response = await api.importProducts(selectedFile);
            } else {
                response = await api.importInventory(selectedFile);
            }

            setResult({
                type: response.sucesso ? "success" : response.linhasComErro > 0 ? "partial" : "error",
                data: response,
            });

            if (response.sucesso && onImportSuccess) {
                onImportSuccess();
            }
        } catch (error) {
            const message = error.message || "Erro ao importar arquivo.";

            setResult({
                type: "error",
                data: {
                    message,
                    erros: [],
                },
            });

            showToast(message, "error");
        } finally {
            setImporting(false);
        }
    }, [selectedFile, activeTab, onImportSuccess, showToast]);

    const handleTabChange = useCallback((key) => {
        setActiveTab(key);
        clearSelection();
    }, [clearSelection]);

    return (
        <div className={styles.pageContainer}>
            <div className={styles.dataContainer}>

                <h1 className="srOnly">Importar planilha</h1>
                <div
                    className={styles.closeButton}
                >
                    <Button
                        text="✕"
                        onClick={() => navigate("/product")}
                        aria-label='Voltar para a tela de produto' 
                        width={'fit-content'} 
                        text={' ✕ '} 
                        colorButton="transparent" 
                        colorHover="none" 
                        colorTitle="var(--text-color)"
                    >
                    </Button>
                </div>
                <div className={styles.tabs}>
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            className={`${styles.tabButton} ${activeTab === tab.key ? styles.tabButtonActive : ""}`}
                            onClick={() => handleTabChange(tab.key)}
                        >
                            {tab.label}
                        </button>

                    ))}
                </div>

                <div className={styles.tabContent}>
                    {activeTab === "cadastro" ? (
                        <>
                            <div style={{display:"flex", gap: 10, flexDirection: "column"}}>
                                <span className={styles.sectionLabel}>Exportar</span>
                                <div className={styles.actionRow}>
                                    <Button
                                        title="Baixar Template"
                                        text={"Baixar Template"}
                                        icon={FiDownload}
                                        onClick={handleDownloadTemplate}
                                        width="100%"
                                        height={40}
                                        tamButton={13}
                                    />
                                    <Button
                                        title="Exportar Produtos"
                                        text={"Exportar Produtos"}
                                        icon={FiDownload}
                                        onClick={handleExportProducts}
                                        width="100%"
                                        height={40}
                                        tamButton={13}
                                    />
                                </div>
                            </div>

                            <div className={styles.sectionGroup}>
                                <span className={styles.sectionLabel}>Importar</span>
                                <div
                                    className={`${styles.uploadArea} ${dragging ? styles.uploadDragging : ""}`}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <FiFile className={styles.uploadIcon} />
                                    <p className={styles.uploadText}>
                                        {selectedFile ? (
                                            <strong>{selectedFile.name}</strong>
                                        ) : (
                                            <>
                                                Arraste um arquivo aqui ou <strong>clique para selecionar</strong>
                                            </>
                                        )}
                                    </p>
                                    <span className={styles.uploadHint}>Formato: .xlsx</span>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".xlsx,.xls"
                                        onChange={handleFileSelect}
                                        style={{ display: "none" }}
                                    />
                                </div>

                                {selectedFile && (
                                    <div className={styles.fileName}>
                                        <FiFile size={14} />
                                        <span>{selectedFile.name}</span>
                                        <button className={styles.removeFileBtn} onClick={clearSelection}>
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                )}

                                {selectedFile && (
                                    <Button
                                        title={importing ? "Importando..." : "Importar Produtos"}
                                        icon={FiUpload}
                                        onClick={handleImport}
                                        disabled={importing}
                                        width="100%"
                                        height={42}
                                        tamButton={14}
                                    />
                                )}

                                {importing && (
                                    <div className={styles.processing}>
                                        <div className={styles.spinner} />
                                        Processando planilha...
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{display:"flex", gap: 10, flexDirection: "column"}}>
                                <span className={styles.sectionLabel}>Inventario</span>
                                <div className={styles.actionRow}>
                                    <Button
                                        title="Baixar Template"
                                        text={"Baixar Template"}
                                        icon={FiDownload}
                                        onClick={handleDownloadTemplate}
                                        width="100%"
                                        height={40}
                                        tamButton={13}
                                    />
                                </div>
                            </div>

                            <div className={styles.sectionGroup}>
                                <span className={styles.sectionLabel}>Importar Inventario</span>
                                <div
                                    className={`${styles.uploadArea} ${dragging ? styles.uploadDragging : ""}`}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <FiFile className={styles.uploadIcon} />
                                    <p className={styles.uploadText}>
                                        {selectedFile ? (
                                            <strong>{selectedFile.name}</strong>
                                        ) : (
                                            <>
                                                Arraste um arquivo aqui ou <strong>clique para selecionar</strong>
                                            </>
                                        )}
                                    </p>
                                    <span className={styles.uploadHint}>Formato: .xlsx</span>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".xlsx,.xls"
                                        onChange={handleFileSelect}
                                        style={{ display: "none" }}
                                    />
                                </div>

                                {selectedFile && (
                                    <div className={styles.fileName}>
                                        <FiFile size={14} />
                                        <span>{selectedFile.name}</span>
                                        <button className={styles.removeFileBtn} onClick={clearSelection}>
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                )}

                                {selectedFile && (
                                    <Button
                                        title={importing ? "Importando..." : "Importar Inventario"}
                                        icon={FiUpload}
                                        onClick={handleImport}
                                        disabled={importing}
                                        width="100%"
                                        height={42}
                                        tamButton={14}
                                    />
                                )}

                                {importing && (
                                    <div className={styles.processing}>
                                        <div className={styles.spinner} />
                                        Processando planilha...
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {result && (
                        <div
                            className={`${styles.resultBox} ${result.type === "success"
                                    ? styles.resultSuccess
                                    : result.type === "partial"
                                        ? styles.resultPartial
                                        : styles.resultError
                                }`}
                        >
                            <div className={styles.resultTitle}>
                                {result.type === "success"
                                    ? "Importacao realizada com sucesso!"
                                    : result.type === "partial"
                                        ? "Importacao concluida com erros"
                                        : "Erro na importacao"}
                            </div>

                            {result.data.linhasProcessadas !== undefined && (
                                <span>
                                    {result.data.linhasProcessadas} linha(s) processada(s)
                                    {result.data.linhasComErro > 0 &&
                                        ` | ${result.data.linhasComErro} linha(s) com erro`}
                                </span>
                            )}

                            {result.data.message && !result.data.linhasProcessadas && (
                                <span>{result.data.message}</span>
                            )}

                            {result.data.erros && result.data.erros.length > 0 && (
                                <ul className={styles.errorList}>
                                    {result.data.erros.map((erro, idx) => (
                                        <li key={idx}>{erro}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>

                {toast && (
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast(null)}
                    />
                )}

            </div>
        </div>
    );
}

export { ExcelImportExport };