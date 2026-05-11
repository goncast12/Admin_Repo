import { LayoutDashboard, Users, Receipt, Settings, LogOut, Landmark } from 'lucide-react';
import { Button } from '../ui/button';

interface AdminSidebarProps {
  activeSection: 'dashboard' | 'users' | 'transactions' | 'central';
  onSectionChange: (section: 'dashboard' | 'users' | 'transactions' | 'central') => void;
}

export function AdminSidebar({ activeSection, onSectionChange }: AdminSidebarProps) {
  const menuItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users' as const, label: 'Usuarios', icon: Users },
    { id: 'transactions' as const, label: 'Transacciones', icon: Receipt },
    { id: 'central' as const, label: 'Banco Central', icon: Landmark },
  ];

  return (
    <div className="w-64 border-r border-border bg-card h-screen flex flex-col">
      <div className="p-6 border-b border-border bg-gradient-to-br from-primary/10 to-transparent">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-white font-bold text-lg">O</span>
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Orbital
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">Panel de Administración</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <Button
              key={item.id}
              variant={isActive ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => onSectionChange(item.id)}
            >
              <Icon className="mr-2 h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </nav>

      <div className="p-4 border-t space-y-2">
        <Button variant="ghost" className="w-full justify-start">
          <Settings className="mr-2 h-4 w-4" />
          Configuración
        </Button>
        <Button variant="ghost" className="w-full justify-start">
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
}
