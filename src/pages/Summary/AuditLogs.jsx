
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import { Table } from '../../components/Table/Table';
import Select from '../../components/Select/Select';
import Input from '../../components/Input/Input';
import { api } from '../../services/api';
import detailStyles from "../../components/Modal/DetailModal.module.css";
import styles from './AuditLogs.module.css'
import React, { useEffect, useState } from 'react'
import { Toast } from '../../components/Toast/Toast';
import Card from '../../components/Card/Card';
import { Modal } from '../../components/Modal/Modal';
import { DateRangeFilter } from "../../components/DateRangeFilter/DateRangeFilter";

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [userQuantity, setUserQuantity] = useState(0);
    const [successQuantity, setSuccessQuantity] = useState(0);
    const [failureQuantity, setFailureQuantity] = useState(0);
    const [logQuantity, setLogQuantity] = useState(0);
    const [loading, setLoading] = useState(true);
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [selectedLog, setSelectedLog] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [userSearch, setUserSearch] = useState("");
    const [statusSearch, setStatusSearch] = useState("");
    const [typeEventSearch, setTypeEventSearch] = useState("");
    const [dateRange, setDateRange] = useState({
        from: new Date(),
        to: new Date(),
    });
    const [appliedFilters, setAppliedFilters] = useState({
        user: "",
        status: "",
        typeEvent: "",
        dataInicio: "",
        dataFim: "",
    });
    const [resultQuantity, setResultQuantity] = useState(0);

    const navigate = useNavigate();

    function openModal(row) {
        setSelectedLog(row);
        setModalIsOpen(true);
    }

    function closeModal() {
        setSelectedLog(null);
        setModalIsOpen(false);
    }

    useEffect(() => {
        async function loadCounters() {
            try {
                const [stats, userCount] = await Promise.all([
                    api.getAuditStats(),
                    api.getUserCount(),
                ]);

                setLogQuantity(stats?.total || 0);
                setSuccessQuantity(stats?.sucesso || 0);
                setFailureQuantity(stats?.erro || 0);
                setUserQuantity(userCount || 0);
            } catch (error) {
                console.error(
                    "Não foi possível carregar os indicadores",
                    error,
                );

                setToast({
                    message:
                        "Não foi possível carregar os indicadores da auditoria.",
                    type: "error",
                });
            }
        }

        loadCounters();
    }, []);

    useEffect(() => {
        async function loadLogs() {
            setLoading(true);

            try {
                const auditData = await api.getAuditLogs({
                    page: currentPage - 1,
                    size: 10,
                    user: appliedFilters.user,
                    status: appliedFilters.status,
                    typeEvent: appliedFilters.typeEvent,
                    dataInicio: appliedFilters.dataInicio,
                    dataFim: appliedFilters.dataFim,
                });

                setLogs(
                    Array.isArray(auditData?.content)
                        ? auditData.content
                        : [],
                );

                setTotalPages(auditData?.totalPages || 1);
                setResultQuantity(auditData?.totalElements || 0);
            } catch (error) {
                console.error(
                    "Não foi possível carregar os logs",
                    error,
                );

                setToast({
                    message:
                        "Não foi possível carregar os logs de auditoria.",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        }

        loadLogs();
    }, [currentPage, appliedFilters]);

    const statusOptions = [
        {
            value: "SUCCESS",
            label: "Sucesso",
        },
        {
            value: "FAILURE",
            label: "Falha",
        },
    ];

    const columns = [
        {
            key: "timestamp",
            label: "Data",
            render: (row) => {
                const date = new Date(row.timestamp);

                return date.toLocaleString("pt-BR");
            },
        },
        {
            key: "status",
            label: "Status",
            render: (row) => (
                <span
                    className={
                        row.status === "SUCCESS"
                            ? styles.successBadge
                            : styles.errorBadge
                    }
                >
                    {row.status}
                </span>
            ),
        },
        
{
    key: "typeEvent",
        label: "Tipo de evento"
},
{
    key: "user",
        label: "Usuário"
},
    ];

function handleFilter() {
    const from = dateRange?.from
        ? new Date(dateRange.from)
        : null;

    const to = dateRange?.to
        ? new Date(dateRange.to)
        : null;

    if (from) {
        from.setHours(0, 0, 0, 0);
    }

    if (to) {
        to.setHours(23, 59, 59, 999);
    }

    if (from && to && from > to) {
        setToast({
            message: "A data inicial não pode ser posterior à data final.",
            type: "error",
        });

        return;
    }

    setCurrentPage(1);

    setAppliedFilters({
        user: userSearch.trim(),
        status: statusSearch,
        typeEvent: typeEventSearch.trim(),
        dataInicio: from ? from.toISOString() : "",
        dataFim: to ? to.toISOString() : "",
    });
}

function clearFilters() {
    setUserSearch("");
    setStatusSearch("");
    setTypeEventSearch("");

    setDateRange({
        from: new Date(),
        to: new Date(),
    });

    setCurrentPage(1);

    setAppliedFilters({
        user: "",
        status: "",
        typeEvent: "",
        dataInicio: "",
        dataFim: "",
    });
}
return (
    <div className={styles.pageContainer}>
        <div className={styles.header}>
            <div>
                <h1>Audit Logs</h1>
            </div>
            <div className={styles.actionGroup}>
                <Button
                    title="Voltar ao resumo"
                    text={'Resumo'}
                    onClick={() => navigate("/summary")}
                    width={190}
                    height={40}
                    tamButton={14}
                />
            </div>
        </div>
        <div className={styles.filtersCard} role="search">
            <div className={styles.filterField}>
                <label id="audit-period-label">
                    Período
                </label>

                <DateRangeFilter
                    range={dateRange}
                    onChange={setDateRange}
                    labelledBy="audit-period-label"
                />
            </div>

            <Input
                text="Usuário"
                placeholder="leonardo@loja.com"
                tooltip="Ex: leonardo@loja.com"
                value={userSearch}
                onChange={(event) => {
                    setUserSearch(event.target.value);
                }}
                aria-label="Filtrar logs por usuário"
                width="100%"
            />

            <Select
                text="Status"
                options={statusOptions}
                value={statusSearch}
                onChange={(event) => {
                    setStatusSearch(event.target.value);
                }}
                aria-label="Filtrar logs por status"
            />

            <Input
                text="Tipo de evento"
                placeholder="SALE_CREATED"
                tooltip="Ex: SALE_CREATED"
                value={typeEventSearch}
                onChange={(event) => {
                    setTypeEventSearch(event.target.value);
                }}
                aria-label="Filtrar logs por tipo de evento"
                width="100%"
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


        <div className={styles.cardContainer}>
            <Card span="Total de eventos" data={logQuantity} />
            <Card span="Sucessos" data={successQuantity} />
            <Card span="Falhas" data={failureQuantity} />
            <Card span="Total usuários" data={userQuantity} />
        </div>

        <section className={styles.tableContainer}>
            <h2>Eventos</h2>

            {loading && logs.length === 0 ? (
                <p>Carregando dados...</p>
            ) : (
                <>
                    <Table
                        captionText="Tabela de eventos da auditoria"
                        flex={1}
                        emptyMessage="Nenhum evento registrado"
                        columns={columns}
                        data={logs}
                        onRowClick={openModal}
                    />

                    {loading && (
                        <p className={styles.loadingPage}>
                            Carregando próxima página...
                        </p>
                    )}
                </>
            )}
            <div className={styles.pages}>

                <span
                    style={{
                        alignSelf: "center",
                        opacity: "0.8"
                    }}
                >
                    Mostrando {(logs.length)} de {resultQuantity} eventos encontrados
                    {" — "}
                    Página {currentPage} de {totalPages || 1}
                </span>

                <div className={styles.pagesButtons}>
                    <Button
                        text="Anterior"
                        width={110}
                        height={38}
                        tamButton={13}
                        aria-label="Página anterior"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        width={'4.5rem'}
                    />

                    <Button
                        aria-label="Próxima página"
                        text="Próxima"
                        width={110}
                        height={38}
                        tamButton={13}
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages || totalPages === 0}
                        width={'4.5rem'}
                    />
                </div>
            </div>
        </section>

        {toast && (
            <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
            />
        )}

        {modalIsOpen && selectedLog && (
  <Modal
    isOpen={modalIsOpen}
    onClose={closeModal}
  >
    <div className={detailStyles.detailContent}>
      <h2 className={detailStyles.title}>
        Evento #{selectedLog.id}
      </h2>

      <div className={detailStyles.infoGrid}>
        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            ID do evento
          </span>

          <span className={detailStyles.infoValue}>
            {selectedLog.eventId}
          </span>
        </div>

        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            Tipo de evento
          </span>

          <span className={detailStyles.infoValue}>
            {selectedLog.typeEvent}
          </span>
        </div>

        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            Usuário
          </span>

          <span className={detailStyles.infoValue}>
            {selectedLog.user || "Não identificado"}
          </span>
        </div>

        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            Data e horário
          </span>

          <span className={detailStyles.infoValue}>
            {new Date(
              selectedLog.timestamp,
            ).toLocaleString("pt-BR")}
          </span>
        </div>
      </div>

      <div className={detailStyles.section}>
        <h3 className={detailStyles.sectionTitle}>
          Resultado
        </h3>

        <span
          className={`
            ${detailStyles.badge}
            ${
              selectedLog.status === "SUCCESS"
                ? detailStyles.badgeSuccess
                : detailStyles.badgeFailure
            }
          `}
        >
          {selectedLog.status === "SUCCESS"
            ? "Sucesso"
            : "Falha"}
        </span>
      </div>

      {selectedLog.messageError && (
        <div className={detailStyles.section}>
          <h3 className={detailStyles.sectionTitle}>
            Mensagem de erro
          </h3>

          <p className={detailStyles.description}>
            {selectedLog.messageError}
          </p>
        </div>
      )}
    </div>
  </Modal>
)}
<div style={{minHeight:60}}></div>
    </div>
)
}
