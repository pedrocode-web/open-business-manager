export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER";
export type RecordStatus = "ACTIVE" | "INACTIVE";
export type StockMovementType = "ENTRY" | "EXIT" | "ADJUSTMENT";
export type SaleStatus = "PENDING" | "PAID" | "CANCELLED";
export type PaymentMethod = "CASH" | "PIX" | "CREDIT_CARD" | "DEBIT_CARD" | "BOLETO";
export type TransactionType = "INCOME" | "EXPENSE";
export type FinancialStatus = "PENDING" | "PAID" | "OVERDUE";

export type PaginatedResponse<T> = {
  items: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: RecordStatus;
  createdAt: string;
  updatedAt?: string;
};

export type Customer = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  document: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  status: RecordStatus;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    sales: number;
  };
  sales?: Sale[];
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  description?: string | null;
  costPrice: number;
  salePrice: number;
  stock: number;
  minimumStock: number;
  status: RecordStatus;
  createdAt: string;
  updatedAt?: string;
  stockStatus?: "NORMAL" | "BAIXO" | "ZERADO";
  visualStatus?: "NORMAL" | "BAIXO" | "ZERADO";
  stockMovements?: StockMovement[];
  saleItems?: SaleItem[];
};

export type StockMovement = {
  id: string;
  productId: string;
  userId: string;
  type: StockMovementType;
  quantity: number;
  reason: string;
  createdAt: string;
  product?: Product;
  user?: User;
};

export type SaleItem = {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
  product?: Product;
  sale?: Sale;
};

export type Sale = {
  id: string;
  customerId: string;
  userId: string;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string | null;
  customer?: Customer;
  user?: User;
  items: SaleItem[];
  transaction?: FinancialTransaction | null;
};

export type FinancialTransaction = {
  id: string;
  saleId?: string | null;
  description: string;
  type: TransactionType;
  category: string;
  amount: number;
  dueDate: string;
  paymentDate?: string | null;
  status: FinancialStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt?: string;
  sale?: Sale | null;
};

export type ActivityLog = {
  id: string;
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  description: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  user?: Pick<User, "name"> | null;
};

export type CompanySettings = {
  id: string;
  companyName: string;
  document: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  theme: "light" | "dark" | "system";
  accentColor: string;
  createdAt: string;
  updatedAt: string;
};

export type DashboardData = {
  stats: {
    totalCustomers: number;
    totalProducts: number;
    lowStockProducts: number;
    monthlySales: number;
    totalRevenue: number;
    pendingTransactions: number;
    estimatedProfit: number;
    activeUsers: number;
  };
  charts: {
    salesLast7Days: Array<{ date: string; vendas: number; receita: number }>;
    monthlyRevenue: Array<{ month: string; receita: number }>;
    topProducts: Array<{ name: string; quantidade: number; receita: number }>;
    financialStatus: Array<{ status: string; total: number }>;
  };
  recentActivities: ActivityLog[];
};

export type SalesReport = {
  items: Sale[];
  summary: {
    total: number;
    count: number;
    paid: number;
    pending: number;
    cancelled: number;
  };
};

export type ProductsReport = {
  items: Array<Product & { sold: number }>;
  summary: {
    totalProducts: number;
    lowStock: number;
    inventoryValue: number;
  };
};

export type FinanceReport = {
  items: FinancialTransaction[];
  summary: {
    income: number;
    expense: number;
    overdue: number;
    balance: number;
  };
};

export type StockReport = {
  items: Product[];
  summary: {
    lowStock: number;
    zeroStock: number;
    totalUnits: number;
  };
};

export type CustomersReport = {
  items: Customer[];
  summary: {
    totalCustomers: number;
    activeCustomers: number;
    inactiveCustomers: number;
  };
};

export type FinanceListResponse = PaginatedResponse<FinancialTransaction> & {
  summary: {
    income: number;
    expense: number;
    overdue: number;
    pending: number;
    paid: number;
    balance: number;
  };
};
