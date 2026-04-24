import { useMemo, useState } from "react";
import {
  useAdminListUsers,
  useAdminUpdateUser,
  useAdminAdjustBalance,
  getAdminListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { rupiah } from "@/lib/format";
import { format } from "date-fns";
import {
  Search,
  MoreHorizontal,
  PauseCircle,
  PlayCircle,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useAdminListUsers();
  const update = useAdminUpdateUser();
  const adjust = useAdminAdjustBalance();

  const [search, setSearch] = useState("");
  const [adjustingUser, setAdjustingUser] = useState<{ id: number; name: string } | null>(
    null,
  );
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustReason, setAdjustReason] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q),
    );
  }, [users, search]);

  const handleSuspend = (id: number, suspended: boolean) => {
    update.mutate(
      { id, data: { suspended } },
      {
        onSuccess: () => {
          toast.success(suspended ? "Pengguna disuspend" : "Pengguna diaktifkan");
          qc.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        },
        onError: () => toast.error("Gagal memperbarui pengguna"),
      },
    );
  };

  const handleRole = (id: number, role: string) => {
    update.mutate(
      { id, data: { role } },
      {
        onSuccess: () => {
          toast.success("Role diperbarui");
          qc.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        },
        onError: () => toast.error("Gagal mengubah role"),
      },
    );
  };

  const submitAdjust = () => {
    if (!adjustingUser) return;
    const amt = Number(adjustAmount);
    if (!amt) {
      toast.error("Jumlah tidak valid");
      return;
    }
    adjust.mutate(
      {
        id: adjustingUser.id,
        data: { amount: amt, reason: adjustReason || undefined },
      },
      {
        onSuccess: () => {
          toast.success(
            `Saldo ${adjustingUser.name} ${amt > 0 ? "ditambah" : "dikurangi"} ${rupiah(
              Math.abs(amt),
            )}`,
          );
          setAdjustingUser(null);
          setAdjustAmount("");
          setAdjustReason("");
          qc.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? "Gagal menyesuaikan saldo"),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Pengguna</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {users.length} pengguna terdaftar.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Pengguna</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Bergabung</TableHead>
                <TableHead className="text-right pr-6">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-10" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    Tidak ada pengguna ditemukan.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
                            {u.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{u.name}</div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {u.role === "admin" ? (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          Admin
                        </Badge>
                      ) : (
                        <Badge variant="outline">User</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {rupiah(u.balance)}
                    </TableCell>
                    <TableCell>
                      {u.suspended ? (
                        <Badge variant="outline" className="bg-rose-500/10 text-rose-500 border-rose-500/30">
                          Suspended
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30">
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(u.createdAt), "d MMM yyyy")}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setAdjustingUser({ id: u.id, name: u.name });
                              setAdjustAmount("");
                              setAdjustReason("");
                            }}
                          >
                            <Wallet className="h-4 w-4 mr-2" />
                            Sesuaikan Saldo
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {u.suspended ? (
                            <DropdownMenuItem onClick={() => handleSuspend(u.id, false)}>
                              <PlayCircle className="h-4 w-4 mr-2" />
                              Aktifkan
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleSuspend(u.id, true)}
                            >
                              <PauseCircle className="h-4 w-4 mr-2" />
                              Suspend
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {u.role === "admin" ? (
                            <DropdownMenuItem onClick={() => handleRole(u.id, "user")}>
                              Jadikan User
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleRole(u.id, "admin")}>
                              Jadikan Admin
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!adjustingUser} onOpenChange={(o) => !o && setAdjustingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sesuaikan Saldo {adjustingUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah (positif untuk tambah, negatif untuk kurangi)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="50000 atau -10000"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Alasan</Label>
              <Textarea
                id="reason"
                rows={2}
                placeholder="Misal: kompensasi error provider"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustingUser(null)}>
              Batal
            </Button>
            <Button onClick={submitAdjust} disabled={adjust.isPending}>
              {adjust.isPending ? "Memproses..." : "Konfirmasi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
