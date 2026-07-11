import { http } from "@/lib/http";
import type {
  CompanySettings,
  Customer,
  CustomersReport,
  DashboardData,
  FinanceListResponse,
  FinanceReport,
  FinancialTransaction,
  PaginatedResponse,
  Product,
  ProductsReport,
  Sale,
  SalesReport,
  StockMovement,
  StockReport,
  User,
} from "@/types";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

type QueryParams = Record<string, string | number | boolean | undefined>;

const get = async <T>(url: string, params?: QueryParams) => {
  const response = await http.get<ApiResponse<T>>(url, { params });
  return response.data.data;
};

const post = async <T, B>(url: string, body?: B) => {
  const response = await http.post<ApiResponse<T>>(url, body);
  return response.data.data;
};

const put = async <T, B>(url: string, body?: B) => {
  const response = await http.put<ApiResponse<T>>(url, body);
  return response.data.data;
};

const remove = async <T>(url: string) => {
  const response = await http.delete<ApiResponse<T>>(url);
  return response.data.data;
};

export const authService = {
  login: (payload: { email: string; password: string }) =>
    post<{ token: string; user: User }, typeof payload>("/auth/login", payload),
  me: () => get<User>("/auth/me"),
};

export const dashboardService = {
  get: () => get<DashboardData>("/dashboard"),
};

export const usersService = {
  list: (params?: QueryParams) => get<PaginatedResponse<User>>("/users", params),
  get: (id: string) => get<User>(`/users/${id}`),
  create: (payload: Partial<User> & { password: string }) => post<User, typeof payload>("/users", payload),
  update: (id: string, payload: Partial<User> & { password?: string }) => put<User, typeof payload>(`/users/${id}`, payload),
  delete: (id: string) => remove<Record<string, never>>(`/users/${id}`),
};

export const customersService = {
  list: (params?: QueryParams) => get<PaginatedResponse<Customer>>("/customers", params),
  get: (id: string) => get<Customer>(`/customers/${id}`),
  create: (payload: Partial<Customer>) => post<Customer, typeof payload>("/customers", payload),
  update: (id: string, payload: Partial<Customer>) => put<Customer, typeof payload>(`/customers/${id}`, payload),
  delete: (id: string) => remove<Record<string, never>>(`/customers/${id}`),
};

export const productsService = {
  list: (params?: QueryParams) => get<PaginatedResponse<Product>>("/products", params),
  get: (id: string) => get<Product>(`/products/${id}`),
  create: (payload: Partial<Product>) => post<Product, typeof payload>("/products", payload),
  update: (id: string, payload: Partial<Product>) => put<Product, typeof payload>(`/products/${id}`, payload),
  delete: (id: string) => remove<Record<string, never>>(`/products/${id}`),
};

export const stockService = {
  list: (params?: QueryParams) => get<PaginatedResponse<Product>>("/stock", params),
  movements: (params?: QueryParams) => get<PaginatedResponse<StockMovement>>("/stock/movements", params),
  createMovement: (payload: { productId: string; type: string; quantity: number; reason: string }) =>
    post("/stock/movement", payload),
};

export const salesService = {
  list: (params?: QueryParams) => get<PaginatedResponse<Sale>>("/sales", params),
  get: (id: string) => get<Sale>(`/sales/${id}`),
  create: (payload: {
    customerId: string;
    items: Array<{ productId: string; quantity: number }>;
    discount: number;
    paymentMethod: string;
    status: string;
    notes?: string;
  }) => post<Sale, typeof payload>("/sales", payload),
  cancel: (id: string) => put<Sale, Record<string, never>>(`/sales/${id}/cancel`, {}),
};

export const financeService = {
  list: (params?: QueryParams) => get<FinanceListResponse>("/finance", params),
  create: (payload: Partial<FinancialTransaction>) => post<FinancialTransaction, typeof payload>("/finance", payload),
  update: (id: string, payload: Partial<FinancialTransaction>) => put<FinancialTransaction, typeof payload>(`/finance/${id}`, payload),
  delete: (id: string) => remove<Record<string, never>>(`/finance/${id}`),
  pay: (id: string) => put<FinancialTransaction, Record<string, never>>(`/finance/${id}/pay`, {}),
};

export const reportsService = {
  sales: (params?: QueryParams) => get<SalesReport>("/reports/sales", params),
  products: () => get<ProductsReport>("/reports/products"),
  finance: (params?: QueryParams) => get<FinanceReport>("/reports/finance", params),
  stock: () => get<StockReport>("/reports/stock"),
  customers: () => get<CustomersReport>("/reports/customers"),
};

export const settingsService = {
  get: () => get<CompanySettings>("/settings"),
  update: (payload: Partial<CompanySettings>) => put<CompanySettings, typeof payload>("/settings", payload),
};
