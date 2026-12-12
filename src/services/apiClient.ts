const RAW_API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://galaxy-finance-js0l.onrender.com/api' : '/api');
const API_BASE = RAW_API_URL.replace(/\/+$/, '');

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = this.resolveStoredToken();
  }

  private resolveStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    return (
      localStorage.getItem('token') ||
      localStorage.getItem('galaxy_token') ||
      localStorage.getItem('rupeewise_token') ||
      null
    );
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('galaxy_token', token);
        localStorage.setItem('rupeewise_token', token);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('galaxy_token');
        localStorage.removeItem('rupeewise_token');
      }
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = this.resolveStoredToken();
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');

    const token = this.getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE}${cleanEndpoint}`;

    // Add a strict 7-second timeout so requests never hang indefinitely on sleeping backends
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        signal: options.signal || controller.signal,
        headers,
        credentials: 'include'
      });
    } catch (networkError: any) {
      clearTimeout(timeoutId);
      if (networkError?.name === 'AbortError') {
        throw new Error('Connection timed out. Server may be waking up.');
      }
      throw new Error(networkError?.message || 'Network connection failed');
    } finally {
      clearTimeout(timeoutId);
    }

    if (response.status === 401) {
      const hadToken = Boolean(this.token || this.resolveStoredToken());
      // Invalidate local token on unauthorized
      this.setToken(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rupeewise_user');
        if (hadToken) {
          window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        }
      }

      const data = await response.json().catch(() => ({}));
      const message = data?.message || data?.error || 'Authentication required. Please sign in.';
      const authError = new Error(message);
      (authError as any).status = 401;
      (authError as any).isAuthError = true;
      throw authError;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    return data as T;
  }

  // --- Auth Endpoints ---
  async register(data: any) {
    const res = await this.request<{ token: string; user: any; message: string; verificationToken?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async login(identifier: string, password: string, rememberMe = true) {
    const res = await this.request<{ token: string; user: any; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, rememberMe })
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async googleSync(payload: { email: string; name?: string; photoURL?: string; uid?: string; idToken?: string }) {
    const res = await this.request<{ token: string; user: any; message: string }>('/auth/google-sync', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async deleteMyAccount(password?: string) {
    const res = await this.request<{ success: boolean; message: string }>('/users/me', {
      method: 'DELETE',
      body: JSON.stringify({ password })
    });
    this.setToken(null);
    return res;
  }

  async eraseAllFinancialData() {
    return this.request<{
      success: boolean;
      message: string;
      erased?: { transactions: number; accounts: number };
    }>('/users/erase-all', {
      method: 'DELETE'
    });
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.setToken(null);
    }
  }

  async sendVerificationEmail() {
    return this.request<{ message: string; verificationToken?: string }>('/auth/send-verification-email', {
      method: 'POST'
    });
  }

  async verifyEmail(token: string) {
    return this.request<{ message: string; emailVerified: boolean }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
  }

  async sendOtp(phone?: string) {
    return this.request<{ message: string; expiresAt: number; otp?: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone })
    });
  }

  async verifyOtp(otp: string) {
    return this.request<{ message: string; phoneVerified: boolean }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ otp })
    });
  }

  async forgotPassword(identifier: string) {
    return this.request<{ message: string; target?: string; otp?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier })
    });
  }

  async resetPassword(data: any) {
    return this.request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // --- User Profile ---
  async getAuthMe() {
    const token = this.getToken();
    if (!token) return null;
    return this.request<{ user: any; message?: string }>('/v1/auth/me');
  }

  async getMe() {
    const token = this.getToken();
    if (!token) return null;
    return this.request<{ user: any; settings: any }>('/users/me');
  }

  async updateMe(data: any) {
    return this.request<{ user: any; message: string }>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  // --- Banks ---
  async getBanks() {
    return this.request<{ banks: any[]; totalBankBalance: number; count: number }>('/banks');
  }

  async createBank(bankData: any) {
    return this.request<{ bank: any; message: string }>('/banks', {
      method: 'POST',
      body: JSON.stringify(bankData)
    });
  }

  async getBank(id: string) {
    return this.request<{ bank: any; transactions: any[]; adjustments: any[] }>(`/banks/${id}`);
  }

  async updateBank(id: string, bankData: any) {
    return this.request<{ bank: any; message: string }>(`/banks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(bankData)
    });
  }

  async deleteBank(id: string) {
    return this.request<{ message: string }>(`/banks/${id}`, {
      method: 'DELETE'
    });
  }

  // --- MongoDB Accounts / Vaults ---
  async getAccounts() {
    const token = this.getToken();
    if (!token) {
      const list: any[] = [];
      (list as any).accounts = list;
      (list as any).success = true;
      return list;
    }
    try {
      const res = await this.request<any>('/accounts');
      const list = Array.isArray(res) ? res : (res && Array.isArray(res.accounts) ? res.accounts : []);
      (list as any).accounts = list;
      (list as any).success = true;
      return list;
    } catch (err: any) {
      if (err?.status === 401 || err?.isAuthError) {
        const list: any[] = [];
        (list as any).accounts = list;
        (list as any).success = true;
        return list;
      }
      throw err;
    }
  }

  async createAccount(accountData: any) {
    return this.request<{ account: any; message: string }>('/accounts', {
      method: 'POST',
      body: JSON.stringify(accountData)
    });
  }

  async deleteAccount(id: string) {
    return this.request<{ message: string; deletedId?: string }>(`/accounts/${id}`, {
      method: 'DELETE'
    });
  }

  async updateAccount(id: string, accountData: any) {
    return this.request<{ account: any; message: string }>(`/accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(accountData)
    });
  }

  async adjustAccountBalance(id: string, newBalance: number, reason: string = 'Manual Balance Adjustment') {
    return this.request<{ account: any; message: string }>(`/accounts/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify({ newBalance, reason })
    }).catch(() => {
      return this.request<any>(`/accounts/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ newBalance, balance: newBalance, openingBalance: newBalance, reason })
      });
    });
  }

  async updateBankBalance(id: string, newBalance: number, reason: string = 'Manual Balance Adjustment') {
    return this.adjustAccountBalance(id, newBalance, reason);
  }

  // --- Transactions ---
  async getTransactions(params: Record<string, any> = {}) {
    const token = this.getToken();
    if (!token) {
      return { transactions: [], pagination: {}, overview: {} };
    }
    try {
      const query = new URLSearchParams();
      for (const key of Object.keys(params)) {
        if (params[key] !== undefined && params[key] !== null) {
          query.set(key, String(params[key]));
        }
      }
      const qStr = query.toString();
      return await this.request<{ transactions: any[]; pagination: any; overview: any }>(`/transactions${qStr ? `?${qStr}` : ''}`);
    } catch (err: any) {
      if (err?.status === 401 || err?.isAuthError) {
        return { transactions: [], pagination: {}, overview: {} };
      }
      throw err;
    }
  }

  async createTransaction(txData: any) {
    return this.request<{ transaction: any; overview: any; message: string }>('/transactions', {
      method: 'POST',
      body: JSON.stringify(txData)
    });
  }

  async updateTransaction(id: string, txData: any) {
    return this.request<{ transaction: any; overview: any; message: string }>(`/transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(txData)
    });
  }

  async deleteTransaction(id: string) {
    return this.request<{ deletedId: string; overview: any; message: string }>(`/transactions/${id}`, {
      method: 'DELETE'
    });
  }

  // --- Budgets ---
  async getBudgets(month?: number, year?: number) {
    const query = month && year ? `?month=${month}&year=${year}` : '';
    return this.request<{ budgets: any[]; month: number; year: number }>(`/budgets${query}`);
  }

  async createBudget(category: string, amount: number, month?: number, year?: number) {
    return this.request<{ budget: any; message: string }>('/budgets', {
      method: 'POST',
      body: JSON.stringify({ category, amount, month, year })
    });
  }

  async deleteBudget(id: string) {
    return this.request<{ message: string }>(`/budgets/${id}`, {
      method: 'DELETE'
    });
  }

  // --- Reports ---
  async getReports(range = 'this_month', startDate?: string, endDate?: string) {
    const query = new URLSearchParams({ range });
    if (startDate) query.set('startDate', startDate);
    if (endDate) query.set('endDate', endDate);
    return this.request<any>(`/reports?${query.toString()}`);
  }

  // --- Calendar ---
  async getCalendar(month: number, year: number, dimension = 'All') {
    return this.request<{ month: number; year: number; dimension: string; days: Record<string, any> }>(
      `/calendar?month=${month}&year=${year}&dimension=${dimension}`
    );
  }

  // --- Settings ---
  async getSettings() {
    return this.request<any>('/settings');
  }

  async updateSettings(settings: any) {
    return this.request<{ settings: any; message: string }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings)
    });
  }

  // --- Custom Categories (MongoDB User Profile with Defensive Local Fallback) ---
  async getCustomCategories() {
    const token = this.getToken();
    if (!token) {
      const local = typeof window !== 'undefined' ? localStorage.getItem('galaxy_custom_categories') : null;
      const parsed = local ? JSON.parse(local) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      (list as any).categories = list;
      (list as any).success = true;
      return list;
    }

    try {
      const res = await this.request<any>('/categories/custom').catch(() => this.request<any>('/users/categories'));
      const list = Array.isArray(res) ? res : (res && Array.isArray(res.categories) ? res.categories : []);
      // Polymorphic properties for backwards and forwards compatibility
      (list as any).categories = list;
      (list as any).success = true;
      return list;
    } catch (error: any) {
      if (error?.status !== 401 && !error?.isAuthError) {
        console.warn('API getCustomCategories failed, reading from local fallback:', error);
      }
      try {
        const local = localStorage.getItem('galaxy_custom_categories');
        const parsed = local ? JSON.parse(local) : [];
        const list = Array.isArray(parsed) ? parsed : [];
        (list as any).categories = list;
        (list as any).success = true;
        return list;
      } catch {
        const empty: any[] = [];
        (empty as any).categories = empty;
        (empty as any).success = true;
        return empty;
      }
    }
  }

  async addCustomCategory(catData: { name: string; color?: string; icon?: string; type?: string }) {
    try {
      const res = await this.request<any>('/categories/custom', {
        method: 'POST',
        body: JSON.stringify(catData),
      }).catch(() =>
        this.request<any>('/users/categories', {
          method: 'POST',
          body: JSON.stringify(catData),
        })
      );
      return res?.category || res;
    } catch (error) {
      console.warn('API addCustomCategory failed, saving to local fallback:', error);
      try {
        const local = localStorage.getItem('galaxy_custom_categories');
        const list = local ? JSON.parse(local) : [];
        const newCategory = { id: `cat-${Date.now()}`, ...catData };
        list.push(newCategory);
        localStorage.setItem('galaxy_custom_categories', JSON.stringify(list));
        return newCategory;
      } catch {
        return { id: `cat-${Date.now()}`, ...catData };
      }
    }
  }

  async deleteCustomCategory(id: string) {
    try {
      return await this.request<{ success: boolean; message: string }>(`/categories/custom/${id}`, {
        method: 'DELETE',
      }).catch(() =>
        this.request<{ success: boolean; message: string }>(`/users/categories/${id}`, {
          method: 'DELETE',
        })
      );
    } catch (error) {
      console.warn('API deleteCustomCategory failed, removing from local fallback:', error);
      try {
        const local = localStorage.getItem('galaxy_custom_categories');
        if (local) {
          const list = JSON.parse(local);
          const filtered = list.filter((c: any) => c.id !== id && c._id !== id);
          localStorage.setItem('galaxy_custom_categories', JSON.stringify(filtered));
        }
      } catch {
        // ignore
      }
      return { success: true, message: 'Removed from local fallback' };
    }
  }

  // --- AI Agent ---
  async chatWithAi(message: string) {
    return this.request<{ reply: string; requiresConfirmation?: boolean; pendingAction?: any }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message })
    });
  }

  async confirmAiAction(actionId: string, confirmed: boolean) {
    return this.request<{ success?: boolean; message: string; deletedId?: string; overview?: any }>('/ai/confirm-action', {
      method: 'POST',
      body: JSON.stringify({ actionId, confirmed })
    });
  }

  async getAiAuditLogs() {
    return this.request<{ logs: any[] }>('/ai/audit-logs');
  }
}

export const api = new ApiClient();
export default api;
