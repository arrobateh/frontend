import { useForm } from "react-hook-form";
import Input from "../Input/Input";
import Button from "../Button/Button";
import styles from "./EditForm.module.css";
import { cpfValidator, phoneValidator } from "../../utils/validators";
import Select from "../Select/Select";
import { api } from "../../services/api";
import ReactSwitch from "react-switch";
import { useEffect, useState } from "react";

export function EditForm({ user, users, onClose, setUsers, showToast }) {

    const [active, setActive] = useState(true)

    const roleOpt = [
        { value: "ROLE_ADMIN", label: "Admin" },
        { value: "ROLE_STOCKKEEPER", label: "Estoquista" },
        { value: "ROLE_CASHIER", label: "Caixa" },
    ]

    const { register, handleSubmit, formState: { errors, dirtyFields, isDirty } } = useForm({
        defaultValues: user
    })

    const handleActive = async () => {
        const newStatus = active ? 'INACTIVE' : 'ACTIVE'
        try {
            const updatedUser = await api.changeUserStatus(user.id, { newStatus })
            setUsers(prevUsers =>
                prevUsers.map(u => u.id === user.id ? updatedUser : u)
            );
            setActive(newStatus === 'ACTIVE')
            {
                active ?
                    showToast("Conta desativada", "success") :
                    showToast("Conta ativada", "success")
            }
        } catch (error) {
            showToast("Não foi possível alterar o status da conta.", "error")
            console.error("erro", error)
        }
    }
    const handleReset = async () => {
        try {
            const [response] = await Promise.all([
                api.forgotPassword(user.email.trim()),
                new Promise(resolve => setTimeout(resolve, 800))
            ]);
            showToast("Instruções para redefinir a senha enviadas para o e-mail.", "success");

        } catch (err) {
            console.error("Erro ao solicitar recuperação:", err);
            showToast("Não foi possível enviar o e-mail.","error");

        }
    }


    const onPatch = async (data) => {

        if (!isDirty) {
            onClose()
            showToast("Nenhum dado foi modificado", "info")
            return
        }
        const changedInputs = Object.keys(dirtyFields).reduce((acc, key) => {
            acc[key] = data[key]
            return acc
        }, {})


        try {
            const updatedUser = await api.updateUser(user.id, changedInputs)

            setUsers(prevUsers =>
                prevUsers.map(u => u.id === user.id ? updatedUser : u)
            )

            onClose()
            showToast("Usuário editado com sucesso", "success")

        } catch (error) {
            console.error("Erro ao atualizar usuário:", error)
            showToast(
                error.response?.data?.message || "Não foi possível atualizar o usuário.",
                "error"
            )
        }
    }
    useEffect(() => {
        if (user.status === 'ACTIVE') {
            setActive(true)
        } else {
            setActive(false)
        }
    }, [user.status])


    return (
        <div className={styles.container}>

            <h2>Editar usuário</h2>

            <Button
                width={'100%'}
                text={active ? 'Desativar conta' : 'Reativar conta'}
                colorButton={active ? 'var(--error-color)' : 'var(--success-color)'}
                colorHover={active ? 'var(--error-color)' : 'var(--success-color)'}
                onClick={handleActive}
            />

            <Button
                width={'100%'}
                text={'Redefinir senha'}
                colorButton="var(--text-mark)"
                colorHover="var(--text-mark-hover)"
                onClick={handleReset}
            />

            <form
                id="patch"
                name="patch"
                className={styles.form}
                onSubmit={handleSubmit(onPatch)}
            >
                <Input
                    text={"Nome"}
                    aria-invalid={errors.firstName ? "true" : "false"}
                    aria-describedby={errors.firstName ? "firstName-error" : undefined}
                    {...register("firstName", { required: "Nome é obrigatório" })}
                ></Input>
                {errors.firstName && (
                    <span id="firstName-error" role="alert" className={styles.error}>{errors.firstName.message}</span>
                )}

                <Input
                    text={"Sobrenome"}
                    aria-invalid={errors.lastName ? "true" : "false"}
                    aria-describedby={errors.lastName ? "lastName-error" : undefined}
                    {...register("lastName", { required: "Sobrenome é obrigatório" })}
                ></Input>
                {errors.lastName && (
                    <span id="lastName-error" role="alert" className={styles.error}>{errors.lastName.message}</span>
                )}


                <Input
                    text={"E-mail"}
                    aria-invalid={errors.email ? "true" : "false"}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    type={"email"}
                    {...register("email", { required: "E-mail é obrigatório" })}
                ></Input>
                {errors.email && (
                    <span id="email-error" role="alert" className={styles.error}>{errors.email.message}</span>
                )}

                <Select
                    text={"Perfil"}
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
                    aria-invalid={errors.address ? "true" : "false"}
                    aria-describedby={errors.address ? "address-error" : undefined}
                    {...register("address", { required: "Endereço é obrigatório" })}
                ></Input>
                {errors.address && (
                    <span id="address-error" role="alert" className={styles.error}>{errors.address.message}</span>
                )}

                <div
                    className={styles.dates}
                    tabIndex={0}
                >
                    <span>Criado em: {new Date(user.createdAt).toLocaleDateString('pt-BR')}</span>
                    <span>Atualizado em: {new Date(user.updatedAt).toLocaleDateString('pt-BR')}</span>
                    {user.inactivatedAt && <span>Inativado em: {new Date(user.inactivatedAt).toLocaleDateString('pt-BR')}</span>}
                </div>


                <Button
                    type='submit'
                    width={'100%'}
                    text={'Salvar Alterações'}
                    colorButton="var(--text-mark)"
                    colorHover="var(--text-mark-hover)"
                />
            </form>
        </div>
    );
}              