import { useEffect, useState } from "react";
import {
  useAdminListPricingRules,
  useAdminUpdatePricingRules,
  useListServices,
  useListCountries,
  getAdminListPricingRulesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, Save, Percent, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function AdminPricing() {
  const qc = useQueryClient();
  const { data, isLoading } = useAdminListPricingRules();
  const { data: services = [] } = useListServices();
  const { data: countries = [] } = useListCountries();
  const update = useAdminUpdatePricingRules();

  const [global, setGlobal] = useState(40);
  const [rate, setRate] = useState(180);
  const [serviceMargins, setServiceMargins] = useState<{ service: string; marginPercent: number }[]>([]);
  const [countryMargins, setCountryMargins] = useState<{ country: string; marginPercent: number }[]>([]);

  useEffect(() => {
    if (data) {
      setGlobal(Number(data.globalMarginPercent ?? 40));
      setRate(Number(data.rubToIdrRate ?? 180));
      setServiceMargins(data.serviceMargins ?? []);
      setCountryMargins(data.countryMargins ?? []);
    }
  }, [data]);

  const save = () => {
    update.mutate(
      {
        data: {
          globalMarginPercent: global,
          rubToIdrRate: rate,
          serviceMargins,
          countryMargins,
        },
      },
      {
        onSuccess: () => {
          toast.success("Aturan harga tersimpan");
          qc.invalidateQueries({ queryKey: getAdminListPricingRulesQueryKey() });
        },
        onError: (e: any) => toast.error(e?.response?.data?.message ?? "Gagal simpan"),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Aturan Harga</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Atur margin global, kurs konversi, dan override per layanan/negara.
          </p>
        </div>
        <Button onClick={save} disabled={update.isPending}>
          <Save className="h-4 w-4 mr-2" />
          {update.isPending ? "Menyimpan..." : "Simpan Semua"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Percent className="h-4 w-4 text-primary" />
              Margin Global
            </CardTitle>
            <CardDescription>
              Persentase markup default di atas harga provider.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={global}
                onChange={(e) => setGlobal(Number(e.target.value))}
                step="1"
                min="0"
                max="500"
              />
              <span className="text-sm font-medium text-muted-foreground">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Contoh: 40% berarti harga jual = harga modal × 1.4
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4 text-primary" />
              Kurs RUB → IDR
            </CardTitle>
            <CardDescription>
              Konversi rubel ke rupiah. Sesuaikan secara berkala.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                step="1"
                min="1"
              />
              <span className="text-sm font-medium text-muted-foreground">IDR / RUB</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Default sekitar 180. Cek kurs aktual sebelum menyesuaikan.
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="services">
        <TabsList>
          <TabsTrigger value="services">Per Layanan</TabsTrigger>
          <TabsTrigger value="countries">Per Negara</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="mt-4">
          <MarginTable
            label="Layanan"
            options={services.map((s) => ({ code: s.code, name: s.name }))}
            rows={serviceMargins}
            onChange={setServiceMargins}
            keyField="service"
          />
        </TabsContent>
        <TabsContent value="countries" className="mt-4">
          <MarginTable
            label="Negara"
            options={countries.map((c) => ({ code: c.code, name: c.name }))}
            rows={countryMargins.map((c) => ({ service: c.country, marginPercent: c.marginPercent }))}
            onChange={(rows) =>
              setCountryMargins(rows.map((r) => ({ country: r.service, marginPercent: r.marginPercent })))
            }
            keyField="country"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MarginTable({
  label,
  options,
  rows,
  onChange,
  keyField,
}: {
  label: string;
  options: { code: string; name: string }[];
  rows: { service: string; marginPercent: number }[];
  onChange: (rows: { service: string; marginPercent: number }[]) => void;
  keyField: string;
}) {
  const addRow = () => {
    const used = new Set(rows.map((r) => r.service));
    const next = options.find((o) => !used.has(o.code));
    if (!next) {
      toast.warning("Semua opsi sudah ditambahkan");
      return;
    }
    onChange([...rows, { service: next.code, marginPercent: 40 }]);
  };

  const updateRow = (i: number, patch: Partial<(typeof rows)[number]>) => {
    const next = [...rows];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };

  const removeRow = (i: number) => {
    onChange(rows.filter((_, idx) => idx !== i));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Override Margin per {label}</CardTitle>
          <CardDescription>
            Nilai di sini akan menggantikan margin global untuk {label.toLowerCase()} terkait.
          </CardDescription>
        </div>
        <Button size="sm" variant="outline" onClick={addRow}>
          <Plus className="h-4 w-4 mr-1" />
          Tambah
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">{label}</TableHead>
              <TableHead className="text-right">Margin (%)</TableHead>
              <TableHead className="text-right pr-6 w-24">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-muted-foreground text-sm">
                  Belum ada override. Tambahkan jika ingin {label.toLowerCase()} tertentu pakai
                  margin berbeda.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r, i) => (
                <TableRow key={`${r.service}-${i}`}>
                  <TableCell className="pl-6 w-1/2">
                    <Select
                      value={r.service}
                      onValueChange={(v) => updateRow(i, { service: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map((o) => (
                          <SelectItem key={o.code} value={o.code}>
                            {o.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Input
                      type="number"
                      value={r.marginPercent}
                      onChange={(e) =>
                        updateRow(i, { marginPercent: Number(e.target.value) })
                      }
                      className="text-right max-w-32 ml-auto"
                    />
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRow(i)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
