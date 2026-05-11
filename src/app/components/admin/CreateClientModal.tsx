import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { createAdminClient, getAdminCatalogs, type AdminCatalogOption } from '../../../lib/api';

interface CreateClientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

const initialForm = {
  nombre: '',
  apellido: '',
  dni: '',
  email: '',
  telefono: '',
  clerk_id: '',
  activo: true,
  role_id: '',
  tipo_cuenta_id: '',
  numero_cuenta: '',
  cbu: '',
  saldo: '0',
  cuenta_activa: true,
};

export function CreateClientModal({ open, onOpenChange, onCreated }: CreateClientModalProps) {
  const [roles, setRoles] = useState<AdminCatalogOption[]>([]);
  const [tiposCuenta, setTiposCuenta] = useState<AdminCatalogOption[]>([]);
  const [loadingCatalogs, setLoadingCatalogs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (!open) return;

    setLoadingCatalogs(true);
    getAdminCatalogs()
      .then((catalogs) => {
        setRoles(catalogs.roles);
        setTiposCuenta(catalogs.tiposCuenta);
      })
      .catch((nextError) => {
        setError(nextError instanceof Error ? nextError.message : 'No se pudieron cargar los catalogos.');
      })
      .finally(() => {
        setLoadingCatalogs(false);
      });
  }, [open]);

  const handleClose = () => {
    setForm(initialForm);
    setError(null);
    onOpenChange(false);
  };

  const handleCreate = async () => {
    if (!form.nombre || !form.apellido || !form.dni || !form.email) {
      setError('Completa nombre, apellido, DNI y email.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createAdminClient({
        nombre: form.nombre,
        apellido: form.apellido,
        dni: form.dni,
        email: form.email,
        telefono: form.telefono || null,
        clerk_id: form.clerk_id || undefined,
        activo: form.activo,
        role_id: form.role_id || undefined,
        tipo_cuenta_id: form.tipo_cuenta_id || undefined,
        numero_cuenta: form.numero_cuenta || undefined,
        cbu: form.cbu || undefined,
        saldo: Number(form.saldo || 0),
        cuenta_activa: form.cuenta_activa,
      });

      handleClose();
      onCreated();
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : 'No se pudo crear el cliente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>Nuevo cliente</DialogTitle>
          <DialogDescription>
            Crea persona, acceso y cuenta principal desde un unico formulario.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="apellido">Apellido</Label>
            <Input id="apellido" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dni">DNI</Label>
            <Input id="dni" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="telefono">Telefono</Label>
            <Input id="telefono" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="clerk">Clerk ID</Label>
            <Input id="clerk" value={form.clerk_id} onChange={(e) => setForm({ ...form, clerk_id: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label>Rol</Label>
            <Select value={form.role_id || 'none'} onValueChange={(value) => setForm({ ...form, role_id: value === 'none' ? '' : value })}>
              <SelectTrigger>
                <SelectValue placeholder={loadingCatalogs ? 'Cargando...' : 'Selecciona un rol'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin rol</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Tipo de cuenta</Label>
            <Select
              value={form.tipo_cuenta_id || 'none'}
              onValueChange={(value) => setForm({ ...form, tipo_cuenta_id: value === 'none' ? '' : value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingCatalogs ? 'Cargando...' : 'Selecciona un tipo'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin cuenta inicial</SelectItem>
                {tiposCuenta.map((tipo) => (
                  <SelectItem key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="numeroCuenta">Numero de cuenta</Label>
            <Input
              id="numeroCuenta"
              value={form.numero_cuenta}
              onChange={(e) => setForm({ ...form, numero_cuenta: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cbu">CBU</Label>
            <Input id="cbu" value={form.cbu} onChange={(e) => setForm({ ...form, cbu: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="saldo">Saldo inicial</Label>
            <Input id="saldo" value={form.saldo} onChange={(e) => setForm({ ...form, saldo: e.target.value })} />
          </div>
          <div className="flex items-center justify-between rounded-xl border p-3">
            <div>
              <p className="text-sm font-medium">Usuario activo</p>
              <p className="text-xs text-muted-foreground">Controla el acceso bancario del cliente.</p>
            </div>
            <Switch checked={form.activo} onCheckedChange={(checked) => setForm({ ...form, activo: checked })} />
          </div>
          <div className="flex items-center justify-between rounded-xl border p-3">
            <div>
              <p className="text-sm font-medium">Cuenta activa</p>
              <p className="text-xs text-muted-foreground">Solo aplica si completas la cuenta inicial.</p>
            </div>
            <Switch
              checked={form.cuenta_activa}
              onCheckedChange={(checked) => setForm({ ...form, cuenta_activa: checked })}
            />
          </div>
        </div>

        {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button onClick={handleCreate} disabled={saving}>
            Crear cliente
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
