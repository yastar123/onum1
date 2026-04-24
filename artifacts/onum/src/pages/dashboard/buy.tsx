import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  useListServices,
  useListCountries,
  useListPopularServices,
  useGetPrices,
  useCreateOrder,
  useGetWallet,
  getGetWalletQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { rupiah } from "@/lib/format";
import { toast } from "sonner";
import {
  Search,
  Sparkles,
  Globe,
  Wallet,
  ShoppingCart,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardBuy() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("6");
  const [maxPrice, setMaxPrice] = useState<string>("");

  const { data: services = [], isLoading: loadingSvc } = useListServices();
  const { data: popular = [] } = useListPopularServices();
  const { data: countries = [], isLoading: loadingCtry } = useListCountries();
  const { data: wallet } = useGetWallet();
  const createOrder = useCreateOrder();

  const { data: priceResp, isFetching: loadingPrice } = useGetPrices(
    { service: selectedService ?? "", country: selectedCountry },
    { query: { enabled: !!selectedService && !!selectedCountry } } as any,
  ) as {
    data: { items: { service: string; country: string; priceIdr: number; stock: number }[] } | undefined;
    isFetching: boolean;
  };
  const pricePreview = priceResp?.items ?? [];

  const filteredServices = useMemo(() => {
    if (!search.trim()) return services;
    const q = search.toLowerCase();
    return services.filter(
      (s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q),
    );
  }, [services, search]);

  const selectedServiceMeta = services.find((s) => s.code === selectedService);
  const selectedCountryMeta = countries.find((c) => c.code === selectedCountry);

  const minPriceIdr = useMemo(() => {
    if (!pricePreview || pricePreview.length === 0) return null;
    return Math.min(...pricePreview.map((p) => p.priceIdr));
  }, [pricePreview]);

  const balance = wallet?.balance ?? 0;
  const insufficient = minPriceIdr !== null && balance < minPriceIdr;

  const handleBuy = () => {
    if (!selectedService) {
      toast.error("Pilih layanan terlebih dulu");
      return;
    }
    createOrder.mutate(
      {
        data: {
          service: selectedService,
          country: selectedCountry,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
        },
      },
      {
        onSuccess: (order) => {
          toast.success("Nomor berhasil dibeli");
          qc.invalidateQueries({ queryKey: getGetWalletQueryKey() });
          qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          setLocation(`/dashboard/orders/${order.id}`);
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? e?.message ?? "Gagal beli nomor"),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Beli Nomor Virtual</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pilih layanan dan negara, nomor langsung aktif dalam hitungan detik.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-card text-sm">
          <Wallet className="h-4 w-4 text-primary" />
          <span className="text-muted-foreground">Saldo:</span>
          <span className="font-bold text-primary">{rupiah(balance)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: Service Picker */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Pilih Layanan
              </CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Cari layanan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="popular">
              <TabsList className="mb-4">
                <TabsTrigger value="popular">
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  Populer
                </TabsTrigger>
                <TabsTrigger value="all">Semua Layanan</TabsTrigger>
              </TabsList>

              <TabsContent value="popular">
                <ServiceGrid
                  list={popular}
                  loading={loadingSvc}
                  selected={selectedService}
                  onSelect={setSelectedService}
                />
              </TabsContent>
              <TabsContent value="all">
                <ServiceGrid
                  list={filteredServices}
                  loading={loadingSvc}
                  selected={selectedService}
                  onSelect={setSelectedService}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Right: Order Summary */}
        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader>
            <CardTitle>Detail Pesanan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Layanan</Label>
              {selectedServiceMeta ? (
                <div className="flex items-center justify-between p-3 rounded-md bg-primary/5 border border-primary/20">
                  <span className="font-semibold">{selectedServiceMeta.name}</span>
                  <Badge variant="outline">{selectedServiceMeta.code}</Badge>
                </div>
              ) : (
                <div className="p-3 rounded-md border border-dashed text-sm text-muted-foreground text-center">
                  Belum ada layanan dipilih
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Negara</Label>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih negara" />
                </SelectTrigger>
                <SelectContent>
                  {loadingCtry ? (
                    <div className="p-2 text-sm">Memuat...</div>
                  ) : (
                    countries.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="flex items-center gap-2">
                          <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                          {c.name}
                          {c.flag && (
                            <span className="text-xs text-muted-foreground">
                              ({c.flag})
                            </span>
                          )}
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxPrice">Harga Maks (opsional)</Label>
              <Input
                id="maxPrice"
                type="number"
                placeholder="Tanpa batas"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Sistem akan menolak jika harga di atas batas Anda.
              </p>
            </div>

            <div className="rounded-lg border p-4 bg-muted/30 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Estimasi Harga</span>
                {loadingPrice ? (
                  <Skeleton className="h-5 w-20" />
                ) : minPriceIdr !== null ? (
                  <span className="font-bold text-primary">
                    {rupiah(minPriceIdr)}
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </div>
              {pricePreview && pricePreview.length > 0 && (
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Stok tersedia</span>
                  <span>
                    {pricePreview.reduce((acc, p) => acc + (p.stock ?? 0), 0)} nomor
                  </span>
                </div>
              )}
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Saldo Anda</span>
                <span>{rupiah(balance)}</span>
              </div>
            </div>

            {insufficient && (
              <div className="text-xs p-3 rounded-md bg-destructive/10 text-destructive border border-destructive/20">
                Saldo tidak cukup. Silakan{" "}
                <a
                  href="/dashboard/topup"
                  className="underline font-semibold"
                  onClick={(e) => {
                    e.preventDefault();
                    setLocation("/dashboard/topup");
                  }}
                >
                  topup dulu
                </a>
                .
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={handleBuy}
              disabled={
                !selectedService || createOrder.isPending || (insufficient ?? false)
              }
            >
              {createOrder.isPending ? (
                "Memproses..."
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Beli Nomor Sekarang
                </>
              )}
            </Button>

            <p className="text-[11px] text-center text-muted-foreground leading-relaxed">
              Saldo otomatis dikembalikan jika SMS tidak masuk dalam 20 menit atau Anda
              membatalkan pesanan.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ServiceGrid({
  list,
  loading,
  selected,
  onSelect,
}: {
  list: { code: string; name: string; category?: string; startingPrice?: number }[];
  loading: boolean;
  selected: string | null;
  onSelect: (code: string) => void;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }
  if (list.length === 0) {
    return (
      <div className="text-center py-12 text-sm text-muted-foreground">
        Tidak ada layanan ditemukan.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {list.map((s) => {
        const active = selected === s.code;
        return (
          <motion.button
            key={s.code}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(s.code)}
            className={`p-4 rounded-lg border text-left transition-all ${
              active
                ? "border-primary bg-primary/5 shadow-sm ring-2 ring-primary/30"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm leading-tight">{s.name}</span>
              {active && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
            </div>
            {s.startingPrice ? (
              <div className="mt-2 text-xs text-muted-foreground">
                Mulai {rupiah(s.startingPrice)}
              </div>
            ) : (
              <div className="mt-2 text-xs text-muted-foreground capitalize">
                {s.category ?? "umum"}
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
