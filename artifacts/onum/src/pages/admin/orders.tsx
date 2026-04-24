import { useMemo, useState } from "react";
import { useAdminListOrders } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { rupiah } from "@/lib/format";
import { format } from "date-fns";
import { Search } from "lucide-react";

export default function AdminOrders() {
  const { data: orders = [], isLoading } = useAdminListOrders();
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = orders;
    if (status !== "ALL") list = list.filter((o) => o.status === status);
    const q = search.toLowerCase().trim();
    if (q) {
      list = list.filter(
        (o) =>
          o.phoneNumber?.toLowerCase().includes(q) ||
          o.userEmail?.toLowerCase().includes(q) ||
          (o.serviceName ?? o.service)?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [orders, status, search]);

  const totalRevenue = filtered
    .filter((o) => o.status === "OTP_RECEIVED" || o.status === "FINISHED")
    .reduce((acc, o) => acc + o.price, 0);
  const totalProfit = filtered
    .filter((o) => o.status === "OTP_RECEIVED" || o.status === "FINISHED")
    .reduce((acc, o) => acc + o.profit, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Semua Pesanan</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Pantau semua aktivitas pembelian nomor.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Total Pesanan (filter)</div>
            <div className="text-2xl font-bold mt-1">{filtered.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Pendapatan Sukses</div>
            <div className="text-2xl font-bold text-primary mt-1">{rupiah(totalRevenue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Profit Sukses</div>
            <div className="text-2xl font-bold text-emerald-500 mt-1">
              {rupiah(totalProfit)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Cari nomor, email, layanan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Status</SelectItem>
            <SelectItem value="WAITING">Waiting</SelectItem>
            <SelectItem value="WAITING_RETRY">Waiting Retry</SelectItem>
            <SelectItem value="OTP_RECEIVED">OTP Received</SelectItem>
            <SelectItem value="FINISHED">Finished</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Tanggal</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Nomor</TableHead>
                <TableHead>Layanan</TableHead>
                <TableHead>Negara</TableHead>
                <TableHead className="text-right">Harga</TableHead>
                <TableHead className="text-right">Profit</TableHead>
                <TableHead>OTP</TableHead>
                <TableHead className="text-right pr-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={9}>
                      <Skeleton className="h-10" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10 text-muted-foreground">
                    Tidak ada pesanan ditemukan.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="pl-6 whitespace-nowrap text-xs">
                      {format(new Date(o.createdAt), "d MMM, HH:mm")}
                    </TableCell>
                    <TableCell className="text-xs">{o.userEmail}</TableCell>
                    <TableCell className="font-mono text-sm">+{o.phoneNumber}</TableCell>
                    <TableCell className="text-sm">{o.serviceName ?? o.service}</TableCell>
                    <TableCell className="text-sm">{o.country}</TableCell>
                    <TableCell className="text-right font-semibold text-sm">
                      {rupiah(o.price)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      <span
                        className={
                          o.profit > 0 ? "text-emerald-500" : "text-muted-foreground"
                        }
                      >
                        {rupiah(o.profit)}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-primary">
                      {o.otpCode || "-"}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <StatusBadge status={o.status} />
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
