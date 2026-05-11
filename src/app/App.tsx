import { useEffect, useState } from 'react';
import { AdminSidebar } from './components/admin/AdminSidebar';
import { DashboardStats } from './components/admin/DashboardStats';
import { UsersTable } from './components/admin/UsersTable';
import { TransactionsAudit } from './components/admin/TransactionsAudit';
import { TransactionChart } from './components/admin/TransactionChart';
import { CentralBankPanel } from './components/admin/CentralBankPanel';
import { CreateClientModal } from './components/admin/CreateClientModal';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { RefreshCcw, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteAdminUser,
  getAdminDashboard,
  getAdminTransactions,
  getAdminUsers,
  updateAdminUser,
  type AdminDashboardStats,
  type AdminTransaction,
  type AdminUser,
} from '../lib/api';

export default function App() {
  const [activeSection, setActiveSection] = useState<'dashboard' | 'users' | 'transactions' | 'central'>('dashboard');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);

    try {
      const [nextUsers, nextTransactions, nextStats] = await Promise.all([
        getAdminUsers(),
        getAdminTransactions(),
        getAdminDashboard(),
      ]);

      setUsers(nextUsers);
      setTransactions(nextTransactions);
      setStats(nextStats);
      setError(null);
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'No se pudo cargar el panel.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateUser = async (updatedUser: AdminUser) => {
    try {
      await updateAdminUser(updatedUser);
      setUsers((currentUsers) =>
        currentUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user))
      );
      toast.success('Cliente actualizado correctamente');
      await loadData();
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'No se pudo actualizar el cliente.';
      toast.error(message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteAdminUser(userId);
      setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userId));
      toast.success('Cliente eliminado correctamente');
      await loadData();
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'No se pudo eliminar el cliente.';
      toast.error(message);
    }
  };

  return (
    <div className="size-full flex bg-background">
      <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />

      <main className="flex-1 overflow-auto bg-gradient-to-br from-background to-background/95">
        <div className="container mx-auto p-6 space-y-6">
          {error && (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}

          {activeSection === 'dashboard' && (
            <>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <p className="text-muted-foreground">Vista general del sistema bancario</p>
              </div>
              <DashboardStats stats={stats} />
              <TransactionChart stats={stats} />
            </>
          )}

          {activeSection === 'users' && (
            <>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Gestion de Usuarios</h2>
                <p className="text-muted-foreground">Administra clientes reales del backend bancario</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={loadData}>
                  <RefreshCcw className="mr-2 h-4 w-4" />
                  Refrescar
                </Button>
                <Button onClick={() => setCreateOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Nuevo cliente
                </Button>
              </div>
              <UsersTable users={users} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} />
            </>
          )}

          {activeSection === 'transactions' && (
            <>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Auditoria de Transacciones</h2>
                <p className="text-muted-foreground">
                  Historial completo de movimientos {loading ? '(cargando...)' : ''}
                </p>
              </div>
              <TransactionsAudit transactions={transactions} />
            </>
          )}

          {activeSection === 'central' && (
            <>
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Integracion Banco Central</h2>
                <p className="text-muted-foreground">
                  Registro de banco, configuracion de credenciales y monitoreo de transferencias centralizadas
                </p>
              </div>
              <CentralBankPanel />
            </>
          )}
        </div>
      </main>

      <Toaster />
      <CreateClientModal open={createOpen} onOpenChange={setCreateOpen} onCreated={loadData} />
    </div>
  );
}
