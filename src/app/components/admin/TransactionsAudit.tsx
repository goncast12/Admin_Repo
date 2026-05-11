import { useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ArrowDownRight, ArrowUpRight, ArrowRightLeft } from 'lucide-react';
import type { AdminTransaction } from '../../../lib/api';

interface TransactionsAuditProps {
  transactions: AdminTransaction[];
}

function normalizeType(type: string) {
  return type.toLowerCase();
}

function getTransactionIcon(type: string) {
  const normalized = normalizeType(type);

  if (normalized.includes('deposit')) {
    return <ArrowDownRight className="h-4 w-4 text-chart-2" />;
  }

  if (normalized.includes('retiro') || normalized.includes('extrac')) {
    return <ArrowUpRight className="h-4 w-4 text-destructive" />;
  }

  return <ArrowRightLeft className="h-4 w-4 text-primary" />;
}

function getStatusBadge(status: AdminTransaction['status']) {
  const variants = {
    completada: 'default',
    pendiente: 'secondary',
    rechazada: 'destructive',
  } as const;

  const labels = {
    completada: 'Completada',
    pendiente: 'Pendiente',
    rechazada: 'Rechazada',
  };

  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}

export function TransactionsAudit({ transactions }: TransactionsAuditProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const typeOptions = useMemo(() => {
    return Array.from(new Set(transactions.map((tx) => tx.type))).sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Auditoria de Transacciones</CardTitle>
        <CardDescription>Historial completo de movimientos de todos los clientes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-4">
          <Input
            placeholder="Buscar por usuario, descripcion o ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              {typeOptions.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="completada">Completadas</SelectItem>
              <SelectItem value="pendiente">Pendientes</SelectItem>
              <SelectItem value="rechazada">Rechazadas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Descripcion</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-sm">{tx.id}</TableCell>
                  <TableCell className="font-medium">{tx.userName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTransactionIcon(tx.type)}
                      <span>{tx.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${Math.abs(tx.amount).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-sm">{formatDate(tx.date)}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{tx.description}</TableCell>
                  <TableCell>{getStatusBadge(tx.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          Mostrando {filteredTransactions.length} de {transactions.length} transacciones
        </div>
      </CardContent>
    </Card>
  );
}
