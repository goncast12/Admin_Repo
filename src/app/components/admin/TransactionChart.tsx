import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { AdminDashboardStats } from '../../../lib/api';

interface TransactionChartProps {
  stats: AdminDashboardStats | null;
}

export function TransactionChart({ stats }: TransactionChartProps) {
  const dayOrder = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
  const fallback = [
    { name: 'lun', depositos: 0, retiros: 0 },
    { name: 'mar', depositos: 0, retiros: 0 },
    { name: 'mie', depositos: 0, retiros: 0 },
    { name: 'jue', depositos: 0, retiros: 0 },
    { name: 'vie', depositos: 0, retiros: 0 },
    { name: 'sab', depositos: 0, retiros: 0 },
    { name: 'dom', depositos: 0, retiros: 0 },
  ];
  const data = stats?.weeklyActivity?.length
    ? [...stats.weeklyActivity].sort((a, b) => dayOrder.indexOf(a.name) - dayOrder.indexOf(b.name))
    : fallback;

  return (
    <Card className="border-border bg-gradient-to-br from-card to-card/80">
      <CardHeader>
        <CardTitle>Actividad Semanal</CardTitle>
        <CardDescription>Depositos y retiros agregados de los ultimos 7 dias</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 85, 247, 0.1)" />
            <XAxis dataKey="name" stroke="#C4B5FD" fontSize={12} />
            <YAxis stroke="#C4B5FD" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#2D1B4E',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '8px',
                color: '#F3F4F6',
              }}
            />
            <Bar dataKey="depositos" fill="#4ADE80" radius={[8, 8, 0, 0]} />
            <Bar dataKey="retiros" fill="#A855F7" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-chart-2" />
            <span className="text-sm text-muted-foreground">Depositos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-sm text-muted-foreground">Retiros</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
