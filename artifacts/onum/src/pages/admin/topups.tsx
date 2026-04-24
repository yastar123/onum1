import { useState } from "react";
import {
  useAdminListTopups,
  useAdminApproveTopup,
  useAdminRejectTopup,
  getAdminListTopupsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { rupiah } from "@/lib/format";
import { toast } from "sonner";
import { format } from "date-fns";
import { CheckCircle2, XCircle, ExternalLink } from "lucide-react";

type TopupStatus = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

export default function AdminTopups() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<TopupStatus>("PENDING");
  const { data: topups = [], isLoading } = useAdminListTopups({
    status: tab === "ALL" ? undefined : tab,
  });

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const approve = useAdminApproveTopup();
  const reject = useAdminRejectTopup();

  const refresh = () =>
    qc.invalidateQueries({ queryKey: getAdminListTopupsQueryKey() });

  const handleApprove = (id: number) => {
    approve.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Topup disetujui dan saldo masuk");
          refresh();
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? "Gagal approve"),
      },
    );
  };

  const submitReject = () => {
    if (!rejectingId || !rejectReason.trim()) {
      toast.error("Alasan reject wajib");
      return;
    }
    reject.mutate(
      { id: rejectingId, data: { reason: rejectReason } },
      {
        onSuccess: () => {
          toast.success("Topup ditolak");
          setRejectingId(null);
          setRejectReason("");
          refresh();
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? "Gagal reject"),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Verifikasi Topup</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve atau reject permintaan topup pengguna.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TopupStatus)}>
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="ALL">Semua</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Tanggal</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Metode</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Bukti</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-10" />
                    </TableCell>
                  </TableRow>
                ))
              ) : topups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    Tidak ada topup pada status ini.
                  </TableCell>
                </TableRow>
              ) : (
                topups.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="pl-6 whitespace-nowrap text-sm">
                      {format(new Date(t.createdAt), "d MMM, HH:mm")}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{t.userName}</div>
                      <div className="text-xs text-muted-foreground">{t.userEmail}</div>
                    </TableCell>
                    <TableCell className="capitalize">{t.method}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {rupiah(t.amount)}
                    </TableCell>
                    <TableCell>
                      {t.proofUrl ? (
                        <a
                          href={t.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-primary text-xs hover:underline"
                        >
                          Lihat <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={t.status} />
                      {t.rejectReason && (
                        <div className="text-xs text-rose-500 mt-1">{t.rejectReason}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {t.status === "PENDING" && (
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApprove(t.id)}
                            disabled={approve.isPending}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            Approve
                          </Button>
                          <Dialog
                            open={rejectingId === t.id}
                            onOpenChange={(o) => {
                              if (!o) {
                                setRejectingId(null);
                                setRejectReason("");
                              }
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setRejectingId(t.id)}
                              >
                                <XCircle className="h-3.5 w-3.5 mr-1" />
                                Reject
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Reject Topup #{t.id}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-3">
                                <div className="text-sm text-muted-foreground">
                                  {t.userName} — {rupiah(t.amount)} via {t.method}
                                </div>
                                <Label htmlFor="reason">Alasan</Label>
                                <Textarea
                                  id="reason"
                                  rows={3}
                                  value={rejectReason}
                                  onChange={(e) => setRejectReason(e.target.value)}
                                  placeholder="Misal: bukti tidak valid"
                                />
                              </div>
                              <DialogFooter>
                                <Button
                                  variant="outline"
                                  onClick={() => setRejectingId(null)}
                                >
                                  Batal
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={submitReject}
                                  disabled={reject.isPending}
                                >
                                  {reject.isPending ? "Menolak..." : "Konfirmasi Reject"}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      )}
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
