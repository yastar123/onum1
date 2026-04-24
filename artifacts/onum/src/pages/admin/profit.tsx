import { useAdminProfit, useAdminTransactionsChart } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { rupiah } from "@/lib/format";
import { TrendingUp, Calendar, CalendarDays, Infinity as InfIcon } from "lucide-react";
import { format } from "date-fns";

function StatBlock({
  title,
  revenue,
  profit,
  icon: Icon,
}: {
  title: string;
  revenue: number;
  profit: number;
  icon: any;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Icon className="h-3.5 w-3.5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{rupiah(profit)}</div>
        <div className="text-xs text-muted-foreground mt-1">
          dari {rupiah(revenue)} pendapatan
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminProfit() {
  const { data, isLoading } = useAdminProfit() as {
    data:
      | {
          today: { revenue: number; profit: number };
          last7Days: { revenue: number; profit: number };
          last30Days: { revenue: number; profit: number };
          allTime: { revenue: number; profit: number };
          topServices: {
            service: string;
            orderCount: number;
            revenue: number;
            profit: number;
          }[];
        }
      | undefined;
    isLoading: boolean;
  };
  const { data: chart = [], isLoading: loadingChart } = useAdminTransactionsChart();

  const chartData = chart.map((p) => ({
    ...p,
    label: format(new Date(p.date), "d MMM"),
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Laporan Profit</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Pendapatan, biaya provider, dan profit bersih.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatBlock
          title="Hari Ini"
          revenue={data?.today.revenue ?? 0}
          profit={data?.today.profit ?? 0}
          icon={Calendar}
        />
        <StatBlock
          title="7 Hari"
          revenue={data?.last7Days.revenue ?? 0}
          profit={data?.last7Days.profit ?? 0}
          icon={CalendarDays}
        />
        <StatBlock
          title="30 Hari"
          revenue={data?.last30Days.revenue ?? 0}
          profit={data?.last30Days.profit ?? 0}
          icon={TrendingUp}
        />
        <StatBlock
          title="All Time"
          revenue={data?.allTime.revenue ?? 0}
          profit={data?.allTime.profit ?? 0}
          icon={InfIcon}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tren Profit (30 Hari Terakhir)</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingChart ? (
            <Skeleton className="h-72 w-full" />
          ) : chartData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
              Belum ada data transaksi.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                    formatter={(value: any) => rupiah(Number(value))}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="hsl(var(--primary))"
                    fill="url(#profitGrad)"
                    strokeWidth={2}
                    name="Profit"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Layanan (All-Time)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Layanan</TableHead>
                <TableHead className="text-right">Order</TableHead>
                <TableHead className="text-right">Pendapatan</TableHead>
                <TableHead className="text-right pr-6">Profit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!data || data.topServices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Belum ada data
                  </TableCell>
                </TableRow>
              ) : (
                data.topServices.map((s, i) => (
                  <TableRow key={s.service ?? i}>
                    <TableCell className="pl-6 font-medium">{s.service ?? "-"}</TableCell>
                    <TableCell className="text-right">{s.orderCount}</TableCell>
                    <TableCell className="text-right">{rupiah(s.revenue)}</TableCell>
                    <TableCell className="text-right pr-6 font-semibold text-emerald-500">
                      {rupiah(s.profit)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
