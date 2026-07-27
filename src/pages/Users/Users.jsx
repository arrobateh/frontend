import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Table } from "../../components/Table/Table";
import styles from "./Users.module.css";
import { useForm } from "react-hook-form";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import { cpfValidator, phoneValidator } from "../../utils/validators";
import Select from "../../components/Select/Select";
import { Modal } from "../../components/Modal/Modal";
import { EditForm } from "../../components/EditForm/EditForm";
import { api } from "../../services/api";
import { Toast } from "../../components/Toast/Toast";

function Users() {
  const [users, setUsers] = useState([]);
  const [usersLenght, setUsersLenght] = useState(0);
  const [toast, setToast] = useState(null);
  const [modalIsOpen, setIsOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [nameSearch, setNameSearch] = useState('')
  const [statusSearch, setStatusSearch] = useState('')
  const [roleSearch, setRoleSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  function openModal(row) {
    setIsOpen(true);
    setSelectedUser(row)

  }

  function closeModal() {
    setIsOpen(false);
    setSelectedUser(null)


  }

  function showToast(message, type = "info") {
    setToast({ message, type });
  }

  const onSubmit = async (data) => {

    setToast(null);

    const userData = {
      firstName: data.firstName,
      lastName: data.lastName,
      cpf: data.cpf.replace(/\D/g, ''),
      email: data.email,
      password: data.password,
      role: data.role,
      phone: data.phone.replace(/\D/g, ''),
      address: data.address
    };
    try {
      await api.createUser(userData);
      loadUsers();
      reset();
      showToast("Usuário cadastrado", "success");

    } catch (error) {
      console.error(error)
      showToast(error.message || "Erro ao salvar usuário no servidor.", "error");
    }
  };

  const loadUsers = async () => {
    try {
      const data = await api.getUsers({ page: currentPage - 1, size: 10, name: nameSearch, role: roleSearch, status: statusSearch });
      setUsersLenght(data.totalElements)
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 1);

    } catch (error) {
      console.error("Failed to fetch users:", error);

      showToast(
        error.response?.data?.message ||
        "Não foi possível carregar os usuários.",
        "error"
      );
    }
  };

  useEffect(() => {
    loadUsers();
  }, [currentPage, nameSearch, statusSearch, roleSearch,]);

  useEffect(() => {
    setCurrentPage(1);
  }, [nameSearch, statusSearch, roleSearch]);


  const columns = [
    { key: "firstName", label: "Nome" },
    {
      key: "role",
      label: "Perfil",
      render: (row) => {
        const roleLabels = {
          ROLE_ADMIN: "Administrador",
          ROLE_STOCKKEEPER: "Estoquista",
          ROLE_CASHIER: "Caixa"
        };
        return roleLabels[row.role] || row.role;
      }
    },
    { key: 'status', label: 'Status', render: (row) => (row.status === 'ACTIVE' ? 'Ativo' : 'Inativo') }
  ];

  const roleOpt = [
    { value: "ROLE_ADMIN", label: "Administrador" },
    { value: "ROLE_STOCKKEEPER", label: "Estoquista" },
    { value: "ROLE_CASHIER", label: "Caixa" },
  ];

  const statusOpt = [
    { value: "INACTIVE", label: "Inativo" },
    { value: "ACTIVE", label: "Ativo" },
  ];



  return (

    // Tabela de usuários<>
    <div className={styles.pageContainer}>

      <div className={styles.tableContainer}>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          <h1 className="srOnly">Gerenciar usuários</h1>

          <h2>Usuários cadastrados</h2>

          <nav aria-label="Área de filtros" className={styles.filtersContainer}>

            <Input aria-label="Filtrar por nome" text="Buscar por nome" type="text" value={nameSearch} onChange={(e) => {
              setNameSearch(e.target.value);

            }} width="100%" />
            <Select aria-label="Filtrar por tipo de perfil" text={'Perfil'} options={roleOpt} onChange={(e) => {
              setRoleSearch(e.target.value);

            }}></Select>

            <Select aria-label="Filtrar por status ativo/inativo" text={'Ativo / Inativo'} options={statusOpt} onChange={(e) => {
              setStatusSearch(e.target.value);

            }}></Select>
          </nav>
        </div>

        <Table
          flex={1}
          columns={columns}
          data={users}
          captionText={'Tabela usuários'}
          onRowClick={(row) => {
            openModal(row)
          }}
        />
        <div className={styles.pages}>

          <span
            style={{
              alignSelf: "center",
              opacity: "0.8"
            }}
          >
            Mostrando {(users.length)} de {usersLenght} usuários encontrados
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
      </div>

      {/*Formulário de cadastro*/}

      <div className={styles.formContainer}>
        <h2>Novo usuário</h2>
        <form
          id="register"
          name="register"
          className={styles.form}
          onSubmit={handleSubmit(onSubmit)}
        >
          <Input
            text={"Nome"}
            placeholder={"João"}
            aria-invalid={errors.firstName ? "true" : "false"}
            aria-describedby={errors.firstName ? "firstName-error" : undefined}
            {...register("firstName", { required: "Nome é obrigatório" })}
          ></Input>
          {errors.firstName && (
            <span id="firstName-error" role="alert" className={styles.error}>{errors.firstName.message}</span>
          )}

          <Input
            text={"Sobrenome"}
            placeholder={"Gomes"}
            aria-invalid={errors.lastName ? "true" : "false"}
            aria-describedby={errors.lastName ? "lastName-error" : undefined}
            {...register("lastName", { required: "Sobrenome é obrigatório" })}
          ></Input>
          {errors.lastName && (
            <span id="lastName-error" role="alert" className={styles.error}>{errors.lastName.message}</span>
          )}

          <Input
            text={"CPF"}
            placeholder={"12345678910"}
            aria-invalid={errors.cpf ? "true" : "false"}
            aria-describedby={errors.cpf ? "cpf-error" : undefined}
            {...register("cpf", {
              required: "Cpf é obrigatório",
              validate: cpfValidator,
            })}
          ></Input>
          {errors.cpf && (
            <span id="cpf-error" role="alert" className={styles.error}>{errors.cpf.message}</span>
          )}

          <Input
            text={"E-mail"}
            placeholder={"Exemplo@exemplo.com"}
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "email-error" : undefined}
            type={"email"}
            {...register("email", { required: "E-mail é obrigatório" })}
          ></Input>
          {errors.email && (
            <span id="email-error" role="alert" className={styles.error}>{errors.email.message}</span>
          )}

          <Input
            text={"Senha"}
            placeholder={"******"}
            aria-invalid={errors.password ? "true" : "false"}
            aria-describedby={errors.password ? "password-error" : undefined}
            type={"password"}
            {...register("password", { required: "Senha é obrigatório" })}
          ></Input>
          {errors.password && (
            <span id="password-error" role="alert" className={styles.error}>{errors.password.message}</span>
          )}

          <Select
            text={"Perfil"}
            placeholder="Escolha uma opção"
            options={roleOpt}
            aria-invalid={errors.role ? "true" : "false"}
            aria-describedby={errors.role ? "role-error" : undefined}
            {...register("role", { required: "O perfil é obrigatório" })}
          />
          {errors.role && (
            <span id="role-error" role="alert" className={styles.error}>{errors.role.message}</span>
          )}

          <Input
            text={"Telefone"}
            placeholder={"21912345678"}
            aria-invalid={errors.phone ? "true" : "false"}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            {...register("phone", {
              required: "Telefone é obrigatório",
              validate: phoneValidator,
            })}
          ></Input>
          {errors.phone && (
            <span id="phone-error" role="alert" className={styles.error}>{errors.phone.message}</span>
          )}

          <Input
            text={"Endereço"}
            placeholder={"Rua da marmota 22 Rio de Janeiro-RJ"}
            aria-invalid={errors.address ? "true" : "false"}
            aria-describedby={errors.address ? "address-error" : undefined}
            {...register("address", { required: "Endereço é obrigatório" })}
          ></Input>
          {errors.address && (
            <span id="address-error" role="alert" className={styles.error}>{errors.address.message}</span>
          )}

          <Button
            type="submit"
            aria-label='Cadastrar usuário'
            text={"Cadastrar usuário"}

            width={"100%"}
          ></Button>
        </form>
      </div>

      {!modalIsOpen && toast && createPortal(
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />,
        document.body
      )}

      {/* Modal para editar ou deletar usuário */}

      {modalIsOpen && (
        <Modal isOpen={modalIsOpen} onClose={closeModal} aria-label='Modal edição de usuários'>
          {selectedUser && (
            <EditForm
              user={selectedUser}
              users={users}
              onClose={closeModal}
              setUsers={setUsers}
              showToast={showToast}
            />
          )}

          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}
        </Modal>
      )}
    </div>


  );
}

export default Users;