import {
  useAdminStats,
  useAdminTransactionsChart,
  useAdminProviderBalance,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { rupiah } from "@/lib/format";
import {
  Users,
  CreditCard,
  ShoppingCart,
  TrendingUp,
  Clock,
  Activity,
  Wallet,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format } from "date-fns";

function StatCard({
  title,
  value,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string | number;
  icon: any;
  accent?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={`h-4 w-4 ${accent ?? "text-muted-foreground"}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

export default function AdminOverview() {
  const { data: stats, isLoading: loadingStats } = useAdminStats();
  const { data: chart, isLoading: loadingChart } = useAdminTransactionsChart();
  const { data: providerBalance } = useAdminProviderBalance();

  if (loadingStats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    );
  }

  const chartData = (chart ?? []).map((p) => ({
    ...p,
    label: format(new Date(p.date), "MMM d"),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ringkasan platform dan kinerja keuangan.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Pengguna"
          value={stats?.totalUsers ?? 0}
          icon={Users}
          accent="text-primary"
        />
        <StatCard
          title="Total Topup"
          value={stats?.totalTopups ?? 0}
          icon={CreditCard}
          accent="text-emerald-500"
        />
        <StatCard
          title="Total Pesanan"
          value={stats?.totalOrders ?? 0}
          icon={ShoppingCart}
          accent="text-violet-500"
        />
        <StatCard
          title="Total Profit"
          value={rupiah(stats?.totalProfit ?? 0)}
          icon={TrendingUp}
          accent="text-emerald-500"
        />
        <StatCard
          title="Topup Pending"
          value={stats?.pendingTopups ?? 0}
          icon={Clock}
          accent="text-amber-500"
        />
        <StatCard
          title="Pesanan Aktif"
          value={stats?.activeOrders ?? 0}
          icon={Activity}
          accent="text-amber-500"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pendapatan & Profit (30 Hari)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingChart ? (
              <Skeleton className="h-72 w-full" />
            ) : chartData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
                Belum ada data
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="prof" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(160 84% 39%)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="hsl(160 84% 39%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                      }}
                      formatter={(value: any) => rupiah(Number(value))}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#rev)" name="Pendapatan" strokeWidth={2} />
                    <Area type="monotone" dataKey="profit" stroke="hsl(160 84% 39%)" fill="url(#prof)" name="Profit" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Saldo Provider
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {providerBalance?.balance?.toLocaleString("en-US") ?? "—"}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {providerBalance?.currency ?? "RUB"} di SMSBower
            </div>
            <div className="mt-6 pt-6 border-t text-xs text-muted-foreground">
              Saldo rendah? Topup di dashboard SMSBower untuk memastikan layanan tetap berjalan.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
