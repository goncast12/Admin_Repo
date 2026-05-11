import { useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Edit, Trash2 } from 'lucide-react';
import { Input } from '../ui/input';
import type { AdminUser } from '../../../lib/api';
import { UserEditModal } from './UserEditModal';

interface UsersTableProps {
  users: AdminUser[];
  onUpdateUser: (user: AdminUser) => void;
  onDeleteUser: (userId: string) => void;
}

export function UsersTable({ users, onUpdateUser, onDeleteUser }: UsersTableProps) {
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleEdit = (user: AdminUser) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleSave = (updatedUser: AdminUser) => {
    onUpdateUser(updatedUser);
    setSelectedUser(null);
  };

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;

    return users.filter((user) => {
      return (
        `${user.nombre} ${user.apellido}`.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.dni.toLowerCase().includes(term) ||
        (user.primaryAccountNumber || '').toLowerCase().includes(term)
      );
    });
  }, [search, users]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Gestion de Clientes</CardTitle>
          <CardDescription>Personas, estado de acceso y balance agregado por cuentas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, email, DNI o cuenta..."
              className="max-w-md"
            />
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>DNI</TableHead>
                  <TableHead>Cuentas</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="font-medium">{`${user.nombre} ${user.apellido}`}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell>{user.dni}</TableCell>
                    <TableCell>
                      <div>{user.accountCount}</div>
                      <div className="text-xs text-muted-foreground">
                        {user.primaryAccountNumber || 'Sin cuenta principal'}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      ${user.balanceTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{user.roles[0] || 'Sin rol'}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === 'active' ? 'default' : 'destructive'}>
                        {user.status === 'active' ? 'Activa' : 'Suspendida'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onDeleteUser(user.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            Mostrando {filteredUsers.length} de {users.length} clientes
          </div>
        </CardContent>
      </Card>

      <UserEditModal
        user={selectedUser}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSave={handleSave}
      />
    </>
  );
}
