import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Users, TrendingUp, DollarSign, Activity } from 'lucide-react';
import type { AdminDashboardStats } from '../../../lib/api';

interface DashboardStatsProps {
  stats: AdminDashboardStats | null;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const safeStats = stats || {
    activeUsers: 0,
    totalUsers: 0,
    last24hTransactions: 0,
    transactionVolume24h: 0,
    totalBalance: 0,
    weeklyActivity: [],
  };

  const cards = [
    {
      title: 'Usuarios Activos',
      value: safeStats.activeUsers,
      total: safeStats.totalUsers,
      icon: Users,
      trend: 'Con al menos una cuenta operativa',
    },
    {
      title: 'Transacciones (24h)',
      value: safeStats.last24hTransactions,
      icon: Activity,
      trend: `$${safeStats.transactionVolume24h.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
    },
    {
      title: 'Volumen 24h',
      value: `$${safeStats.transactionVolume24h.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      trend: 'Movimientos de las ultimas 24 horas',
    },
    {
      title: 'Balance Agregado',
      value: `$${safeStats.totalBalance.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      trend: 'Total en cuentas bancarias',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((stat, index) => {
        const iconBgColors = ['bg-primary/10', 'bg-accent/10', 'bg-chart-2/10', 'bg-chart-5/10'];
        const iconColors = ['text-primary', 'text-accent', 'text-chart-2', 'text-chart-5'];

        return (
          <Card key={index} className="border-border bg-gradient-to-br from-card to-card/80 hover:shadow-lg hover:shadow-primary/20 transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${iconBgColors[index]}`}>
                <stat.icon className={`h-4 w-4 ${iconColors[index]}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {'total' in stat && stat.total !== undefined && (
                <p className="text-xs text-muted-foreground">de {stat.total} totales</p>
              )}
              <p className="text-xs text-accent mt-1">{stat.trend}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
