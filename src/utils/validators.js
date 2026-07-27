import { cpf } from 'cpf-cnpj-validator';

export const cpfValidator = (cpfEntry) => {
  if (!cpfEntry) return true;

  const digits = cpfEntry.replace(/\D/g, '');

  if (digits.length > 11) {
    return 'CPF deve ter 11 dígitos';
  }

  if (cpf.isValid(digits)) {
    return true;
  }

  return 'CPF Inválido.';
};

export const phoneValidator = (phoneEntry) => {

  if (!phoneEntry) return true;

  const digits = phoneEntry.replace(/\D/g, '');

  if (digits.length > 11) {
    return 'Telefone deve ter 11 dígitos';
  }

  if (digits.length < 11) {
    return 'Telefone deve ter 11 dígitos';
  }

  return true;
};