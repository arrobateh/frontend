const BASE_URL = import.meta.env.VITE_API_URL || "/api";

function handleAuthError(res) {
  if (res.status === 401 || res.status === 403) {
    window.dispatchEvent(new CustomEvent("auth:unauthorized", {
      detail: { status: res.status }
    }));
  }
}

async function requestDownload(path, filename) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const message =
      data?.message || data?.error || `Erro ao baixar arquivo (${res.status}).`;
    throw new Error(message);
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

async function requestUpload(path, file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Erro ao importar arquivo (${res.status}).`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

function buildHeaders(isFormData = false) {
  const headers = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

async function request(path, { method = "GET", body } = {}) {
  const headers = buildHeaders();

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    if (res.status === 204) return;
  }

  if (!res.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Erro na requisição (${res.status}).`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

//CHATBOT
export async function enviarMensagem(message) {
  const data = await request("/chat", {
    method: "POST",
    body: { message },
  });
  return data?.response ?? "Sem resposta do assistente.";
}

export const api = {
  login: (email, password, remember = false) =>
    request("/auth/login", { method: "POST", body: { email, password, remember  }, auth: false}),
  logout: () =>
    request("/auth/logout", { method: "POST" }),
  resetPassword: (email, oldPassword, newPassword) =>
    request("/auth/reset-password", { method: "POST", body: { email, oldPassword, newPassword } }),
  forgotPassword: (email) =>
    request("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPasswordWithToken: (token, newPassword) =>
    request("/auth/reset-password-with-token", { method: "POST", body: { token, newPassword } }),
  me: () => request("/auth/me"),

  // REQUISIÇÕES REFERENTES AOS PRODUTOS
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ""
      )
    ).toString();
    return request(`/products${qs ? `?${qs}` : ""}`);
  },

  getProductById: (id) => request(`/products/${encodeURIComponent(id)}`),

  getProductBySku: (skuCode) =>
    request(`/products/sku/${encodeURIComponent(skuCode)}`),

  getProductsByName: (name, params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ""
      )
    ).toString();
    return request(
      `/products/name/${encodeURIComponent(name)}${qs ? `?${qs}` : ""}`
    );
  },

  getProductByCodInter: (codInter) =>
    request(`/products/internal-code/${encodeURIComponent(codInter)}`),

  createProduct: (data) =>
    request("/products", { method: "POST", body: data }),

  updateProduct: (id, data) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: data,
    }),

  updateProductPrice: (id, data) =>
    request(`/products/${encodeURIComponent(id)}/price`, {
      method: "PUT",
      body: data,
    }),

  stockEntrada: (id, quantity) =>
    request(`/products/${encodeURIComponent(id)}/stock/add`, {
      method: "PATCH",
      body: { quantity },
    }),

  stockAjuste: (id, stockQuantity) =>
    request(`/products/${encodeURIComponent(id)}/stock`, {
      method: "PUT",
      body: { stockQuantity },
    }),

  changeProductStatus: (id, active) =>
    request(`/products/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: { active },
    }),

  deleteProduct: (id) =>
    request(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),

  // REQUISIÇÕES REFERENTES AS VENDAS
  getSales: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ""
      )
    ).toString();
    return request(`/sales${qs ? `?${qs}` : ""}`);
  },

  getSaleById: (id) => request(`/sales/${encodeURIComponent(id)}`),

  createSale: ({
    userId,
    paymentMethod,
    totalDiscount = 0,
    observation = "",
    items,
  }) =>
    request("/sales", {
      method: "POST",
      body: { userId, paymentMethod, totalDiscount, observation, items },
    }),

  cancelSale: (id) =>
    request(`/sales/${encodeURIComponent(id)}/cancel`, { method: "PUT" }),

  confirmSale: (id) =>
    request(`/sales/${encodeURIComponent(id)}/confirm`, { method: "PUT" }),

  completeSale: (id) =>
    request(`/sales/${encodeURIComponent(id)}/complete`, { method: "PUT" }),

  // REQUISIÇÕES REFERENTES A USUARIOS
  getUsers: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ""
      )
    ).toString();
    return request(`/users${qs ? `?${qs}` : ""}`);
  },
  createUser: (data) => request("/users", { method: "POST", body: data }),
  updateUser: (id, data) =>
    request(`/users/${id}`, { method: "PATCH", body: data }),
  changeUserStatus: (id, data) =>
    request(`/users/${id}/change-status`, { method: "PATCH", body: data }),

  // REQUISIÇÕES REFERENTES A AUDITORIA
  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== ""
      )
    ).toString();
    return request(`/audit${qs ? `?${qs}` : ""}`);
  },

  getAuditLogByEventoId: (eventoId) => request(`/audit/evento/${eventoId}`),

  getAuditLogsByTipoEvento: (tipoEvento) =>
    request(`/audit/tipo/${tipoEvento}`),

  getAuditLogsByStatus: (status) => request(`/audit/status/${status}`),

  getAuditLogsByPeriodo: (dataInicio, dataFim) =>
    request(
      `/audit/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`
    ),

  getAuditStats: () => request(`/audit/estatisticas`),
  getUserCount: () => request(`/audit/user-count`),
  getSuccessCount: () => request(`/audit/success-count`),
  getFailureCount: () => request(`/audit/failure-count`),

  // REQUISIÇÕES REFERENTES AOS ALERTAS
  getAlerts: () => request("/alerts"),
  getLowStockAlerts: () => request("/alerts/low-stock"),

  // REQUISIÇÕES REFERENTES A IMPORTAÇÃO E EXPORTAÇÃO DE PRODUTOS E INVENTÁRIO
  downloadProductTemplate: () =>
    requestDownload("/products/export/template", "template_produtos.xlsx"),
  exportProducts: () =>
    requestDownload("/products/export", "produtos.xlsx"),
  importProducts: (file) => requestUpload("/products/import", file),
  downloadInventoryTemplate: () =>
    requestDownload(
      "/products/export/inventory-template",
      "template_inventario.xlsx"
    ),
  importInventory: (file) => requestUpload("/products/import/inventory", file),
};