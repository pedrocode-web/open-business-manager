import {
  FinancialStatus,
  PaymentMethod,
  RecordStatus,
  Role,
  SaleStatus,
  StockMovementType,
  TransactionType,
} from "@/types";

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);

export const formatDate = (value?: string | Date | null) => {
  if (!value) return "-";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
};

export const roleLabels: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
  VIEWER: "Viewer",
};

export const recordStatusLabels: Record<RecordStatus, string> = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
};

export const saleStatusLabels: Record<SaleStatus, string> = {
  PENDING: "Pendente",
  PAID: "Pago",
  CANCELLED: "Cancelado",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: "Dinheiro",
  PIX: "Pix",
  CREDIT_CARD: "Cartao de credito",
  DEBIT_CARD: "Cartao de debito",
  BOLETO: "Boleto",
};

export const transactionTypeLabels: Record<TransactionType, string> = {
  INCOME: "Entrada",
  EXPENSE: "Saida",
};

export const financialStatusLabels: Record<FinancialStatus, string> = {
  PENDING: "Pendente",
  PAID: "Pago",
  OVERDUE: "Atrasado",
};

export const stockMovementLabels: Record<StockMovementType, string> = {
  ENTRY: "Entrada",
  EXIT: "Saida",
  ADJUSTMENT: "Ajuste",
};
