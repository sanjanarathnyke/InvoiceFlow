import type {
  AuthResponse,
  Company,
  Customer,
  Invoice,
  Letterhead,
  Payment,
  Product,
} from "@/types";

const BASE_URL = "/api";

const isBrowser = () => typeof window !== "undefined";

export const API = {
  // ── Token & User helpers (exact legacy localStorage keys) ──────────────────
  getToken(): string | null {
    return isBrowser() ? localStorage.getItem("invoiceflow_token") : null;
  },
  setToken(t: string) {
    if (isBrowser()) localStorage.setItem("invoiceflow_token", t);
  },
  removeToken() {
    if (isBrowser()) localStorage.removeItem("invoiceflow_token");
  },
  getUserId(): string | null {
    return isBrowser() ? localStorage.getItem("invoiceflow_userId") : null;
  },
  setUserId(id: number | string) {
    if (isBrowser()) localStorage.setItem("invoiceflow_userId", String(id));
  },
  getUserName(): string {
    return isBrowser()
      ? localStorage.getItem("invoiceflow_userName") || "User"
      : "User";
  },
  setUserName(name: string) {
    if (isBrowser()) localStorage.setItem("invoiceflow_userName", name);
  },
  clearSession() {
    this.removeToken();
    if (isBrowser()) {
      localStorage.removeItem("invoiceflow_userId");
      localStorage.removeItem("invoiceflow_userName");
    }
  },

  // ── Core fetch ─────────────────────────────────────────────────────────────
  async request<T>(
    method: string,
    path: string,
    body: unknown = null,
    auth = true
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = this.getToken();
    if (auth && token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const opts: RequestInit = { method, headers };
    if (body !== null && body !== undefined) {
      if (body instanceof FormData) {
        delete headers["Content-Type"];
        opts.body = body;
      } else {
        opts.body = JSON.stringify(body);
      }
    }

    const res = await fetch(BASE_URL + path, opts);
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const serverMsg = data?.message || data?.error;
      if (serverMsg) {
        throw new Error(serverMsg);
      }
      if (res.status >= 500) {
        throw new Error(
          `Backend server unreachable (HTTP ${res.status}). Make sure the Express API server is running on port 3000.`
        );
      }
      throw new Error(`HTTP ${res.status}`);
    }
    return (data ?? {}) as T;
  },

  get<T>(path: string, auth = true) {
    return this.request<T>("GET", path, null, auth);
  },
  post<T>(path: string, body: unknown, auth = true) {
    return this.request<T>("POST", path, body, auth);
  },
  put<T>(path: string, body: unknown, auth = true) {
    return this.request<T>("PUT", path, body, auth);
  },
  delete<T>(path: string, auth = true) {
    return this.request<T>("DELETE", path, null, auth);
  },

  // ── Auth ───────────────────────────────────────────────────────────────────
  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await this.post<AuthResponse>(
      "/users/login",
      { email, password },
      false
    );
    if (data.token) this.setToken(data.token);
    if (data.user?.id) this.setUserId(data.user.id);
    if (data.user?.name) this.setUserName(data.user.name);
    return data;
  },

  async register(
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> {
    return this.post<AuthResponse>(
      "/users/register",
      { name, email, password },
      false
    );
  },

  // ── Customers ──────────────────────────────────────────────────────────────
  getCustomers() {
    return this.get<Customer[]>("/customers");
  },
  getCustomer(id: number | string) {
    return this.get<Customer>(`/customers/${id}`);
  },
  createCustomer(data: FormData | Record<string, unknown>) {
    return this.post<{ message: string; customer: Customer }>("/customers", data);
  },
  updateCustomer(id: number | string, data: FormData | Record<string, unknown>) {
    return this.put<{ message: string; customer: Customer }>(
      `/customers/${id}`,
      data
    );
  },
  deleteCustomer(id: number | string) {
    return this.delete<{ message: string }>(`/customers/${id}`);
  },

  // ── Products ───────────────────────────────────────────────────────────────
  getProducts() {
    return this.get<Product[]>("/products");
  },
  getProduct(id: number | string) {
    return this.get<Product>(`/products/${id}`);
  },
  createProduct(data: Record<string, unknown>) {
    return this.post<{ message: string; product: Product }>("/products", data);
  },
  updateProduct(id: number | string, data: Record<string, unknown>) {
    return this.put<{ message: string; product: Product }>(
      `/products/${id}`,
      data
    );
  },
  deleteProduct(id: number | string) {
    return this.delete<{ message: string }>(`/products/${id}`);
  },

  // ── Invoices ───────────────────────────────────────────────────────────────
  getInvoices() {
    return this.get<Invoice[]>("/invoices");
  },
  getInvoice(id: number | string) {
    return this.get<Invoice>(`/invoices/${id}`);
  },
  createInvoice(data: Record<string, unknown>) {
    return this.post<{ message: string; invoice: Invoice; id?: number }>(
      "/invoices",
      data
    );
  },
  updateInvoice(id: number | string, data: Record<string, unknown>) {
    return this.put<{ message: string; invoice: Invoice }>(
      `/invoices/${id}`,
      data
    );
  },
  deleteInvoice(id: number | string) {
    return this.delete<{ message: string }>(`/invoices/${id}`);
  },

  // ── Invoice Items ──────────────────────────────────────────────────────────
  createInvoiceItem(data: Record<string, unknown>) {
    return this.post("/invoice-items", data);
  },

  // ── Payments ───────────────────────────────────────────────────────────────
  getPayments() {
    return this.get<Payment[]>("/payments");
  },
  createPayment(data: Record<string, unknown>) {
    return this.post<{ message: string; payment: Payment }>("/payments", data);
  },
  deletePayment(id: number | string) {
    return this.delete<{ message: string }>(`/payments/${id}`);
  },

  // ── Companies ──────────────────────────────────────────────────────────────
  getCompanies() {
    return this.get<Company[]>("/companies");
  },
  getCompany(id: number | string) {
    return this.get<Company>(`/companies/${id}`);
  },
  createCompany(data: FormData | Record<string, unknown>) {
    return this.post<{ message: string; company: Company }>("/companies", data);
  },
  updateCompany(id: number | string, data: FormData | Record<string, unknown>) {
    return this.put<{ message: string; company: Company }>(
      `/companies/${id}`,
      data
    );
  },
  deleteCompany(id: number | string) {
    return this.delete<{ message: string }>(`/companies/${id}`);
  },

  // ── Letterheads ────────────────────────────────────────────────────────────
  getLetterheads() {
    return this.get<Letterhead[]>("/letterheads");
  },
  getLetterhead(id: number | string) {
    return this.get<Letterhead>(`/letterheads/${id}`);
  },
  getLetterheadByCompany(companyId: number | string) {
    return this.get<Letterhead>(`/letterheads/company/${companyId}`);
  },
  createLetterhead(data: FormData | Record<string, unknown>) {
    return this.post<{ message: string; letterhead: Letterhead; id?: number }>(
      "/letterheads",
      data
    );
  },
  updateLetterhead(
    id: number | string,
    data: FormData | Record<string, unknown>
  ) {
    return this.put<{ message: string; letterhead: Letterhead }>(
      `/letterheads/${id}`,
      data
    );
  },
  deleteLetterhead(id: number | string) {
    return this.delete<{ message: string }>(`/letterheads/${id}`);
  },
};
