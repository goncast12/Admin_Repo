const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export interface AdminUser {
  id: string;
  usuarioId: string | null;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  telefono: string | null;
  joinedDate: string;
  accountCount: number;
  balanceTotal: number;
  creditLimit: number;
  primaryAccountNumber: string | null;
  status: 'active' | 'suspended';
  roles: string[];
}

export interface AdminTransaction {
  id: string;
  userName: string;
  userId: string;
  type: string;
  amount: number;
  date: string;
  description: string;
  status: 'completada' | 'pendiente' | 'rechazada';
}

export interface AdminDashboardStats {
  activeUsers: number;
  totalUsers: number;
  last24hTransactions: number;
  transactionVolume24h: number;
  totalBalance: number;
  weeklyActivity: Array<{
    name: string;
    depositos: number;
    retiros: number;
  }>;
}

export interface AdminCatalogOption {
  id: string;
  nombre: string;
  descripcion?: string | null;
  limite_transferencia?: string | number | null;
}

export interface CentralIntegrationConfig {
  baseUrl: string;
  environment: 'test' | 'prod';
  apiKeyConfigured: boolean;
  registerTokenConfigured: boolean;
}

export interface CentralTransaction {
  _id: string;
  cbuOrigen: string;
  cbuDestino: string;
  importe: number;
  estado: 'aprobada' | 'rechazada';
  motivoRechazo?: string | null;
  bankCodeOrigen: number;
  bankCodeDestino: number;
  createdAt: string;
  personaOrigen: {
    nombre: string;
    apellido: string;
    dni: string;
    cbu: string;
    alias?: string | null;
  };
  personaDestino: {
    nombre: string;
    apellido: string;
    cbu: string;
    alias?: string | null;
  };
}

export interface CreateAdminClientPayload {
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  telefono?: string | null;
  clerk_id?: string;
  activo?: boolean;
  role_id?: string;
  tipo_cuenta_id?: string;
  numero_cuenta?: string;
  cbu?: string;
  saldo?: number;
  cuenta_activa?: boolean;
}

interface AdminClientsResponse {
  data: Array<{
    id: string;
    usuario_id: string | null;
    nombre: string;
    apellido: string;
    email: string;
    dni: string;
    telefono: string | null;
    created_at: string;
    status: 'active' | 'suspended';
    account_count: number;
    balance_total: number;
    credit_limit: number;
    primary_account_number: string | null;
    roles: Array<{ nombre: string }>;
  }>;
}

interface AdminTransactionsResponse {
  data: Array<{
    id: string;
    persona_origen_id: string;
    usuario_origen_nombre: string;
    tipo_transaccion_nombre: string;
    monto: string | number;
    descripcion?: string | null;
    estado: 'completada' | 'pendiente' | 'rechazada';
    created_at: string;
  }>;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || payload?.message || 'No se pudo completar la solicitud.');
  }

  return response.json() as Promise<T>;
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await request<AdminClientsResponse>('/admin/clientes');

  return response.data.map((item) => ({
    id: item.id,
    usuarioId: item.usuario_id,
    nombre: item.nombre,
    apellido: item.apellido,
    email: item.email,
    dni: item.dni,
    telefono: item.telefono,
    joinedDate: item.created_at,
    accountCount: item.account_count,
    balanceTotal: Number(item.balance_total || 0),
    creditLimit: Number(item.credit_limit || 0),
    primaryAccountNumber: item.primary_account_number,
    status: item.status,
    roles: item.roles.map((role) => role.nombre),
  }));
}

export async function getAdminTransactions(): Promise<AdminTransaction[]> {
  const response = await request<AdminTransactionsResponse>('/admin/transacciones');

  return response.data.map((item) => ({
    id: item.id,
    userName: item.usuario_origen_nombre,
    userId: item.persona_origen_id,
    type: item.tipo_transaccion_nombre,
    amount: Number(item.monto || 0),
    date: item.created_at,
    description: item.descripcion || 'Sin descripcion',
    status: item.estado,
  }));
}

export function getAdminDashboard(): Promise<AdminDashboardStats> {
  return request<AdminDashboardStats>('/admin/dashboard');
}

export async function updateAdminUser(user: AdminUser): Promise<void> {
  await request(`/personas/${user.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      telefono: user.telefono,
    }),
  });

  if (user.usuarioId) {
    await request(`/usuarios/${user.usuarioId}`, {
      method: 'PUT',
      body: JSON.stringify({
        activo: user.status === 'active',
      }),
    });
  }
}

export function deleteAdminUser(personaId: string): Promise<void> {
  return request(`/personas/${personaId}`, {
    method: 'DELETE',
  });
}

export function getAdminCatalogs(): Promise<{
  roles: AdminCatalogOption[];
  tiposCuenta: AdminCatalogOption[];
}> {
  return request('/admin/catalogos');
}

export function createAdminClient(payload: CreateAdminClientPayload): Promise<void> {
  return request('/admin/clientes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getCentralIntegrationConfig(): Promise<CentralIntegrationConfig> {
  return request('/central/config');
}

export function getCentralTransactions(minutos = 30): Promise<CentralTransaction[]> {
  return request(`/central/transactions?minutos=${minutos}`);
}

export function registerCentralBank(name: string, registerToken?: string): Promise<{
  bankId: string;
  bankCode: number;
  name: string;
  apiKey: string;
  environment: string;
}> {
  return request('/central/banks/register', {
    method: 'POST',
    body: JSON.stringify({
      name,
      ...(registerToken ? { registerToken } : {}),
    }),
  });
}

export function renameCentralBank(name: string): Promise<void> {
  return request('/central/banks/me', {
    method: 'PUT',
    body: JSON.stringify({ name }),
  });
}
