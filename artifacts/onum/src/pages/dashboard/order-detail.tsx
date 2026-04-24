import { useState } from "react";
import { useLocation } from "wouter";
import {
  usePollOrder,
  getPollOrderQueryKey,
  useCancelOrder,
  useRetryOrder,
  useFinishOrder,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { rupiah } from "@/lib/format";
import { toast } from "sonner";
import {
  Copy,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Phone,
  Globe,
  Tag,
  Clock,
} from "lucide-react";
import { format } from "date-fns";

interface Props {
  id: string;
}

export default function DashboardOrderDetail({ id }: Props) {
  const orderId = Number(id);
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState<string | null>(null);

  const { data, isLoading, refetch } = usePollOrder(orderId, {
    query: {
      queryKey: getPollOrderQueryKey(orderId),
      refetchInterval: (query) => {
        const status = (query.state.data as any)?.order?.status;
        return status === "WAITING" || status === "WAITING_RETRY" ? 3000 : false;
      },
    },
  });
  const order = data?.order;

  const cancelMutation = useCancelOrder();
  const retryMutation = useRetryOrder();
  const finishMutation = useFinishOrder();

  const copy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
    toast.success(`${label} disalin`);
  };

  const handleCancel = () => {
    cancelMutation.mutate(
      { id: orderId },
      {
        onSuccess: () => {
          toast.success("Pesanan dibatalkan");
          refetch();
        },
        onError: (e: any) => toast.error(e?.data?.message ?? "Gagal membatalkan"),
      }
    );
  };

  const handleRetry = () => {
    retryMutation.mutate(
      { id: orderId },
      {
        onSuccess: () => {
          toast.success("Meminta SMS baru");
          refetch();
        },
        onError: (e: any) => toast.error(e?.data?.message ?? "Gagal meminta SMS"),
      }
    );
  };

  const handleFinish = () => {
    finishMutation.mutate(
      { id: orderId },
      {
        onSuccess: () => {
          toast.success("Pesanan selesai");
          refetch();
        },
        onError: (e: any) => toast.error(e?.data?.message ?? "Gagal menyelesaikan"),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Pesanan tidak ditemukan</p>
        <Button variant="link" onClick={() => setLocation("/dashboard/orders")}>
          Kembali ke daftar
        </Button>
      </div>
    );
  }

  const isActive = order.status === "WAITING" || order.status === "WAITING_RETRY";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/dashboard/orders")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pesanan #{order.id}</h1>
          <p className="text-sm text-muted-foreground">
            {format(new Date(order.createdAt), "d MMM yyyy, HH:mm")}
          </p>
        </div>
        <div className="ml-auto">
          <StatusBadge status={order.status} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Nomor Telepon
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Phone className="h-7 w-7 text-primary" />
            <span className="text-3xl md:text-4xl font-bold tracking-tight font-mono">
              +{order.phoneNumber}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copy("Nomor", order.phoneNumber)}
            >
              <Copy className="h-3.5 w-3.5 mr-1.5" />
              {copied === "Nomor" ? "Tersalin" : "Salin"}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="secondary" className="gap-1.5">
              <Tag className="h-3 w-3" />
              {order.serviceName ?? order.service}
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Globe className="h-3 w-3" />
              {order.countryName ?? order.country}
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              {rupiah(order.price)}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card
        className={
          order.otpCode
            ? "border-emerald-500/50 bg-emerald-500/5"
            : "border-dashed"
        }
      >
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            Kode OTP
            {isActive && (
              <span className="flex items-center gap-1.5 text-xs text-amber-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                Menunggu SMS...
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {order.otpCode ? (
            <div className="flex items-center gap-4">
              <span className="text-4xl md:text-5xl font-bold font-mono tracking-widest text-emerald-600 dark:text-emerald-400">
                {order.otpCode}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copy("OTP", order.otpCode!)}
              >
                <Copy className="h-3.5 w-3.5 mr-1.5" />
                {copied === "OTP" ? "Tersalin" : "Salin"}
              </Button>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm py-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Belum ada kode masuk. Halaman akan refresh otomatis.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3">
            {isActive && (
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={cancelMutation.isPending}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Batalkan
              </Button>
            )}
            {order.otpCode && order.status !== "FINISHED" && order.status !== "CANCELLED" && (
              <>
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  disabled={retryMutation.isPending}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Minta SMS Lagi
                </Button>
                <Button
                  onClick={handleFinish}
                  disabled={finishMutation.isPending}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Selesai
                </Button>
              </>
            )}
            {(order.status === "FINISHED" || order.status === "CANCELLED") && (
              <p className="text-sm text-muted-foreground py-2">
                Pesanan ini sudah selesai diproses.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
