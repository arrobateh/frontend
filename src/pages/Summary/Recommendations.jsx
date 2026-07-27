import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Select from '../../components/Select/Select';
import Input from '../../components/Input/Input';
import { api } from '../../services/api';
import styles from './Recommendations.module.css'
import detailStyles from "../../components/Modal/DetailModal.module.css";
import React, { useEffect, useMemo, useState } from 'react'
import { Toast } from '../../components/Toast/Toast';
import Card from '../../components/Card/Card';
import { Modal } from '../../components/Modal/Modal';
import { Table } from '../../components/Table/Table';
import { DateRangeFilter } from "../../components/DateRangeFilter/DateRangeFilter";

export default function Recommendations() {
    const [alerts, setAlerts] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [selectedAlert, setSelectedAlert] = useState(null);

    const [searchText, setSearchText] = useState("");
    const [tagSearch, setTagSearch] = useState("");
    const [dateRange, setDateRange] = useState({
        from: null,
        to: null,
    });
    const [appliedFilters, setAppliedFilters] = useState({
        search: "",
        tag: "",
        dataInicio: "",
        dataFim: "",
    });

    const navigate = useNavigate();

    function openModal(row) {
        setSelectedAlert(row);
        setModalIsOpen(true);
    }

    function closeModal() {
        setSelectedAlert(null);
        setModalIsOpen(false);
    }
    useEffect(() => {
        async function loadAlerts() {
            try {
                const data = await api.getAlerts();

                setAlerts(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Erro ao carregar alertas:", error);

                setToast({
                    message: "Não foi possível carregar os alertas e recomendações.",
                    type: "error",
                });
            } finally {
                setLoading(false);
            }
        }

        loadAlerts();
    }, []);

    const tagOptions = useMemo(() => {
        const uniqueTags = Array.from(
            new Set(alerts.map((alert) => alert.tag).filter(Boolean))
        );

        return [
            ...uniqueTags.map((tag) => ({ value: tag, label: tag })),
        ];
    }, [alerts]);

    const filteredAlerts = useMemo(() => {
        const from = appliedFilters.dataInicio
            ? new Date(appliedFilters.dataInicio)
            : null;

        const to = appliedFilters.dataFim
            ? new Date(appliedFilters.dataFim)
            : null;

        const search = appliedFilters.search.toLowerCase();

        return alerts.filter((alert) => {
            if (appliedFilters.tag && alert.tag !== appliedFilters.tag) {
                return false;
            }

            if (search) {
                const matchesSearch =
                    alert.title?.toLowerCase().includes(search) ||
                    alert.desc?.toLowerCase().includes(search);

                if (!matchesSearch) {
                    return false;
                }
            }

            if (from || to) {
                if (!alert.updatedAt) {
                    return false;
                }

                const updatedAt = new Date(alert.updatedAt);

                if (from && updatedAt < from) {
                    return false;
                }

                if (to && updatedAt > to) {
                    return false;
                }
            }

            return true;
        });
    }, [alerts, appliedFilters]);

    const alertData = filteredAlerts.filter((alert) => {
        return (
            alert.type === "critico" ||
            alert.type === "baixo" ||
            alert.type === "parado"
        );
    });

    const recommendationData = filteredAlerts.filter((alert) => {
        return alert.type === "reposicao";
    });

    function handleFilter() {
        const from = dateRange?.from ? new Date(dateRange.from) : null;
        const to = dateRange?.to ? new Date(dateRange.to) : null;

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

        setAppliedFilters({
            search: searchText.trim(),
            tag: tagSearch,
            dataInicio: from ? from.toISOString() : "",
            dataFim: to ? to.toISOString() : "",
        });
    }

    function clearFilters() {
        setSearchText("");
        setTagSearch("");

        setDateRange({
            from: null,
            to: null,
        });

        setAppliedFilters({
            search: "",
            tag: "",
            dataInicio: "",
            dataFim: "",
        });
    }

    const alertColumns = [
        {
            key: "title",
            label: "Alerta",
        },
        {
            key: "desc",
            label: "Descrição",
        },
        {
            key: "tag",
            label: "Classificação",
            render: (row) => (
                <div className={
                    row.tag === "Prioridade alta"
                        ? styles.criticalBadge :
                        row.tag === "Prioridade média"
                            ? styles.mediumBadge
                            : styles.otherBadge
                }>

                    <span

                    >
                        {row.tag}
                    </span>
                </div>
            ),
        },
    ];

    const recommendationColumns = [
        {
            key: "title",
            label: "Recomendação",
        },
        {
            key: "desc",
            label: "Descrição",
        },
        {
            key: "tag",
            label: "Classificação",
            render: (row) => (
                <div className={styles.mediumBadge}>
                    <span
                    >
                        {row.tag}
                    </span>
                </div>
            ),

        },
    ];


    return (
        <div className={styles.pageContainer}>
            <div className={styles.header}>
                <div>
                    <h1>Alertas e recomendações</h1>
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
            <div className={styles.filtersCard} role="search" aria-label="Filtros dos alertas e recomendações">
                <div className={styles.filterField}>
                    <label id="recommendations-period-label">
                        Período
                    </label>

                    <DateRangeFilter
                        range={dateRange}
                        onChange={setDateRange}
                        labelledBy="recommendations-period-label"
                    />
                </div>

                <Input
                    text="Buscar"
                    placeholder="Ex.: estoque crítico"
                    value={searchText}
                    onChange={(event) => {
                        setSearchText(event.target.value);
                    }}
                    aria-label="Filtrar por título ou descrição"
                    width="100%"
                />

                <Select
                    text="Classificação"
                    options={tagOptions}
                    value={tagSearch}
                    onChange={(event) => {
                        setTagSearch(event.target.value);
                    }}
                    aria-label="Filtrar por classificação"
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

            <section className={styles.tableContainer}>
                <h2>Alertas</h2>

                {loading ? (
                    <p>Carregando alertas...</p>
                ) : (
                    <Table
                        captionText="Tabela de alertas"
                        emptyMessage="Nenhum alerta disponível"
                        columns={alertColumns}
                        data={alertData}
                        onRowClick={openModal}
                    />
                )}
            </section>

            <section className={styles.tableContainer}>
                <h2>Recomendações</h2>

                {loading ? (
                    <p>Carregando recomendações...</p>
                ) : (
                    <Table
                        captionText="Tabela de recomendações"
                        emptyMessage="Nenhuma recomendação disponível"
                        columns={recommendationColumns}
                        data={recommendationData}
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

            {modalIsOpen && selectedAlert && (
  <Modal
    isOpen={modalIsOpen}
    onClose={closeModal}
  >
    <div className={detailStyles.detailContent}>
      <h2 className={detailStyles.title}>
        {selectedAlert.title}
      </h2>

      <div className={detailStyles.infoGrid}>
        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            Categoria
          </span>

          <span className={detailStyles.infoValue}>
            {selectedAlert.type === "reposicao"
              ? "Recomendação"
              : "Alerta"}
          </span>
        </div>

        <div className={detailStyles.infoBlock}>
          <span className={detailStyles.infoLabel}>
            Classificação
          </span>

          <span className={styles.infoValue}>
            {selectedAlert.tag || "Não informada"}
          </span>
        </div>
      </div>

      <div className={detailStyles.section}>
        <h3 className={detailStyles.sectionTitle}>
          Descrição
        </h3>

        <p className={detailStyles.description}>
          {selectedAlert.desc}
        </p>
      </div>

      {selectedAlert.type === "critico" && (
        <span
          className={`
            ${detailStyles.badge}
            ${detailStyles.badgeCritical}
          `}
        >
          Prioridade alta
        </span>
      )}

      {selectedAlert.type === "baixo" && (
        <span
          className={`
            ${detailStyles.badge}
            ${detailStyles.badgeLow}
          `}
        >
          Estoque baixo
        </span>
      )}
    </div>
  </Modal>
)}
        </div>
    )
}