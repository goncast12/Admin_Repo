import { useEffect, useMemo, useState } from 'react';
import { Landmark, RefreshCcw, ShieldCheck, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import {
  getCentralIntegrationConfig,
  getCentralTransactions,
  registerCentralBank,
  renameCentralBank,
  type CentralIntegrationConfig,
  type CentralTransaction,
} from '../../../lib/api';

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function CentralBankPanel() {
  const [config, setConfig] = useState<CentralIntegrationConfig | null>(null);
  const [transactions, setTransactions] = useState<CentralTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [minutes, setMinutes] = useState('30');
  const [bankName, setBankName] = useState('');
  const [registerToken, setRegisterToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const refresh = async (nextMinutes = Number(minutes) || 30) => {
    setLoading(true);

    try {
      const [nextConfig, nextTransactions] = await Promise.all([
        getCentralIntegrationConfig(),
        getCentralTransactions(nextMinutes),
      ]);

      setConfig(nextConfig);
      setTransactions(nextTransactions);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo cargar la integracion con Banco Central.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const summary = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        acc.total += 1;
        acc.amount += Number(tx.importe || 0);
        if (tx.estado === 'aprobada') acc.approved += 1;
        if (tx.estado === 'rechazada') acc.rejected += 1;
        return acc;
      },
      { total: 0, approved: 0, rejected: 0, amount: 0 }
    );
  }, [transactions]);

  const handleRegister = async () => {
    if (!bankName.trim()) {
      toast.error('Ingresa el nombre del banco.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await registerCentralBank(bankName.trim(), registerToken.trim() || undefined);
      toast.success(`Banco registrado. API key recibida para ${result.name}.`);
      setRegisterToken('');
      await refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo registrar el banco.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRename = async () => {
    if (!bankName.trim()) {
      toast.error('Ingresa el nuevo nombre del banco.');
      return;
    }

    setSubmitting(true);

    try {
      await renameCentralBank(bankName.trim());
      toast.success('Nombre del banco actualizado en Banco Central.');
      await refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo actualizar el nombre.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Entorno central</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary" />
              <span className="text-2xl font-bold uppercase">{config?.environment || 'test'}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{config?.baseUrl || 'Sin URL configurada'}</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">API key</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-bold">
              {config?.apiKeyConfigured ? (
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-amber-500" />
              )}
              {config?.apiKeyConfigured ? 'Configurada' : 'Pendiente'}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Necesaria para personas y transacciones.</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Transacciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.total}</div>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.approved} aprobadas, {summary.rejected} rechazadas
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Volumen central</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${summary.amount.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Suma de importes en la ventana consultada.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuracion del banco</CardTitle>
          <CardDescription>
            Usa este panel para registrar tu banco en Banco Central o actualizar su nombre.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-[2fr_2fr_auto_auto]">
          <Input
            placeholder="Nombre del banco"
            value={bankName}
            onChange={(event) => setBankName(event.target.value)}
          />
          <Input
            placeholder="Register token (solo alta inicial)"
            value={registerToken}
            onChange={(event) => setRegisterToken(event.target.value)}
          />
          <Button onClick={handleRegister} disabled={submitting}>
            Registrar banco
          </Button>
          <Button variant="secondary" onClick={handleRename} disabled={submitting}>
            Cambiar nombre
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Transacciones de Banco Central</CardTitle>
            <CardDescription>Consulta enriquecida de la API central para auditoria y monitoreo.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
              className="w-24"
              placeholder="30"
            />
            <Button variant="outline" onClick={() => refresh(Number(minutes) || 30)} disabled={loading}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Refrescar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
              Cargando transacciones centrales...
            </div>
          )}

          {!loading && transactions.length === 0 && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
              No hay transacciones devueltas por Banco Central para esa ventana.
            </div>
          )}

          {transactions.map((tx) => (
            <div key={tx._id} className="rounded-2xl border border-border bg-card/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {tx.personaOrigen.nombre} {tx.personaOrigen.apellido} {'->'} {tx.personaDestino.nombre}{' '}
                    {tx.personaDestino.apellido}
                  </p>
                  <p className="text-xs text-muted-foreground">{tx._id}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={tx.estado === 'aprobada' ? 'default' : 'destructive'}>{tx.estado}</Badge>
                  <span className="font-semibold">
                    ${Number(tx.importe || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2 xl:grid-cols-4">
                <span>Origen: {tx.cbuOrigen}</span>
                <span>Destino: {tx.cbuDestino}</span>
                <span>Bancos: {tx.bankCodeOrigen} {'->'} {tx.bankCodeDestino}</span>
                <span>{formatDate(tx.createdAt)}</span>
              </div>
              {tx.motivoRechazo && (
                <p className="mt-2 text-sm text-destructive">Motivo de rechazo: {tx.motivoRechazo}</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
