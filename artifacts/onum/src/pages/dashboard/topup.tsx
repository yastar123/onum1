import { useState } from "react";
import {
  useListTopupMethods,
  useListMyTopups,
  useCreateTopup,
  getListMyTopupsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { rupiah } from "@/lib/format";
import { toast } from "sonner";
import { format } from "date-fns";
import { Copy, QrCode, Building2, Bitcoin, Wallet, Info } from "lucide-react";
import { motion } from "framer-motion";

const QUICK_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];

const METHOD_ICONS: Record<string, any> = {
  qris: QrCode,
  bank: Building2,
  crypto: Bitcoin,
};

export default function DashboardTopup() {
  const qc = useQueryClient();
  const [methodId, setMethodId] = useState<string>("qris");
  const [amount, setAmount] = useState<string>("50000");
  const [proofUrl, setProofUrl] = useState<string>("");
  const [note, setNote] = useState<string>("");

  const { data: methods = [], isLoading: loadingMethods } = useListTopupMethods();
  const { data: topups = [], isLoading: loadingTopups } = useListMyTopups();
  const createTopup = useCreateTopup();

  const selected = methods.find((m) => m.id === methodId);

  const submit = () => {
    const amt = Number(amount);
    if (!amt || amt < 10000) {
      toast.error("Minimal topup Rp 10.000");
      return;
    }
    createTopup.mutate(
      {
        data: {
          amount: amt,
          method: methodId,
          proofUrl: proofUrl || undefined,
          note: note || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Topup berhasil dibuat. Menunggu verifikasi admin.");
          setProofUrl("");
          setNote("");
          qc.invalidateQueries({ queryKey: getListMyTopupsQueryKey() });
        },
        onError: (e: any) =>
          toast.error(
            e?.response?.data?.message ?? e?.message ?? "Gagal membuat topup",
          ),
      },
    );
  };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Disalin ke clipboard");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Topup Saldo</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Isi saldo wallet untuk mulai membeli nomor virtual.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {/* Method Picker */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                Metode Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingMethods ? (
                <div className="grid sm:grid-cols-3 gap-3">
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {methods.map((m) => {
                    const Icon = METHOD_ICONS[m.id] ?? Wallet;
                    const active = methodId === m.id;
                    return (
                      <motion.button
                        key={m.id}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setMethodId(m.id)}
                        className={`p-4 rounded-lg border text-left transition-all ${
                          active
                            ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                            : "hover:border-primary/50 hover:bg-muted/30"
                        }`}
                      >
                        <Icon
                          className={`h-6 w-6 mb-2 ${
                            active ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                        <div className="font-semibold text-sm">{m.name}</div>
                        <div className="text-xs text-muted-foreground mt-1 capitalize">
                          {m.type.toLowerCase()}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Method Instructions */}
          {selected && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Instruksi {selected.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-2 p-3 rounded-md bg-muted/40 text-sm">
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <p className="text-muted-foreground leading-relaxed">
                    {selected.instructions}
                  </p>
                </div>

                {selected.accountInfo && (
                  <div className="rounded-md border bg-card p-3">
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-xs sm:text-sm font-mono break-all leading-relaxed">
                        {selected.accountInfo}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copy(selected.accountInfo!)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* History */}
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Topup</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Tanggal</TableHead>
                    <TableHead>Metode</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                    <TableHead className="text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingTopups ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Memuat...
                      </TableCell>
                    </TableRow>
                  ) : topups.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Belum ada topup
                      </TableCell>
                    </TableRow>
                  ) : (
                    topups.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="pl-6 whitespace-nowrap">
                          {format(new Date(t.createdAt), "d MMM, HH:mm")}
                        </TableCell>
                        <TableCell className="capitalize">{t.method}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {rupiah(t.amount)}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <StatusBadge status={t.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right: Form */}
        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader>
            <CardTitle>Konfirmasi Topup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah (IDR)</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50000"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_AMOUNTS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAmount(String(a))}
                    className={`text-xs px-2.5 py-1 rounded-md border transition ${
                      amount === String(a)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {rupiah(a)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="proof">Link Bukti Bayar (opsional)</Label>
              <Input
                id="proof"
                type="url"
                placeholder="https://imgur.com/..."
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Upload screenshot bukti transfer ke Imgur / Google Drive lalu paste link-nya
                di sini.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Catatan (opsional)</Label>
              <Textarea
                id="note"
                rows={3}
                placeholder="Misal: nama pengirim, jam transfer, dll."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={submit}
              disabled={createTopup.isPending}
            >
              {createTopup.isPending ? "Mengirim..." : `Topup ${rupiah(Number(amount) || 0)}`}
            </Button>

            <p className="text-[11px] text-center text-muted-foreground leading-relaxed">
              Saldo akan masuk otomatis setelah admin memverifikasi pembayaran (1-15 menit pada
              jam kerja).
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
