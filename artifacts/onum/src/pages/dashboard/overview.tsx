import { Link } from "wouter";
import {
  useGetDashboardSummary,
  useGetWallet,
  useListTransactions,
  useGetRecentOrders,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";
import { rupiah } from "@/lib/format";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import {
  Wallet,
  ShoppingCart,
  CheckCircle2,
  Clock,
  Plus,
  Phone,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";

function StatCard({
  title,
  value,
  icon: Icon,
  accent,
  loading,
}: {
  title: string;
  value: string | number;
  icon: any;
  accent?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${accent ?? "text-muted-foreground"}`} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: wallet, isLoading: loadingWallet } = useGetWallet();
  const { data: transactions = [], isLoading: loadingTx } = useListTransactions({ limit: 6 });
  const { data: recent = [], isLoading: loadingRecent } = useGetRecentOrders();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Selamat datang, {user?.name?.split(" ")[0] ?? "User"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pantau aktivitas akun, saldo, dan pesanan Anda di sini.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/topup">
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Topup
            </Button>
          </Link>
          <Link href="/dashboard/buy">
            <Button>
              <Phone className="h-4 w-4 mr-2" />
              Beli Nomor
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Saldo"
          value={rupiah(wallet?.balance ?? 0)}
          icon={Wallet}
          accent="text-primary"
          loading={loadingWallet}
        />
        <StatCard
          title="Total Pesanan"
          value={summary?.totalOrders ?? 0}
          icon={ShoppingCart}
          accent="text-violet-500"
          loading={loadingSummary}
        />
        <StatCard
          title="Pesanan Sukses"
          value={summary?.successOrders ?? 0}
          icon={CheckCircle2}
          accent="text-emerald-500"
          loading={loadingSummary}
        />
        <StatCard
          title="Pesanan Aktif"
          value={summary?.pendingOrders ?? 0}
          icon={Clock}
          accent="text-amber-500"
          loading={loadingSummary}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pesanan Terbaru</CardTitle>
              <CardDescription>5 pesanan terakhir Anda.</CardDescription>
            </div>
            <Link href="/dashboard/orders">
              <Button variant="ghost" size="sm">
                Semua <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Nomor</TableHead>
                  <TableHead>Layanan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Harga</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingRecent ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-8" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : recent.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-8 text-muted-foreground text-sm"
                    >
                      Belum ada pesanan.{" "}
                      <Link
                        href="/dashboard/buy"
                        className="text-primary hover:underline font-medium"
                      >
                        Beli nomor pertama
                      </Link>
                    </TableCell>
                  </TableRow>
                ) : (
                  recent.slice(0, 5).map((o) => (
                    <TableRow key={o.id} className="cursor-pointer">
                      <TableCell className="pl-6 font-mono">+{o.phoneNumber}</TableCell>
                      <TableCell>{o.serviceName ?? o.service}</TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="text-right pr-6 font-medium">
                        {rupiah(o.price)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Aktivitas Saldo</CardTitle>
            <CardDescription>Mutasi terbaru.</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingTx ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">
                Belum ada aktivitas.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-2 border-b last:border-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{tx.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(tx.createdAt), "d MMM, HH:mm")}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-semibold whitespace-nowrap ${
                        tx.amount > 0 ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {tx.amount > 0 ? "+" : ""}
                      {rupiah(tx.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
