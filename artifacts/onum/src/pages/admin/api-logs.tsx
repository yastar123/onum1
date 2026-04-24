import { useState } from "react";
import { useAdminListApiLogs } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle2, XCircle, Clock, Eye } from "lucide-react";

const ACTION_OPTIONS = [
  "ALL",
  "getBalance",
  "getNumber",
  "getStatus",
  "setStatus",
  "getPrices",
  "getServicesList",
];

export default function AdminApiLogs() {
  const [action, setAction] = useState("ALL");
  const { data: logs = [], isLoading } = useAdminListApiLogs({
    action: action === "ALL" ? undefined : action,
    limit: 200,
  });

  const [selected, setSelected] = useState<(typeof logs)[number] | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Log API Provider</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Lacak setiap permintaan ke SMSBower API.
          </p>
        </div>
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACTION_OPTIONS.map((a) => (
              <SelectItem key={a} value={a}>
                {a === "ALL" ? "Semua Action" : a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Waktu</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Status</TableHead>
                <TableHead className="text-right">Code</TableHead>
                <TableHead className="text-right">Durasi</TableHead>
                <TableHead className="text-right pr-6">Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-10" />
                    </TableCell>
                  </TableRow>
                ))
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    Belum ada log API.
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="pl-6 whitespace-nowrap text-xs font-mono">
                      {format(new Date(l.createdAt), "HH:mm:ss")}
                      <div className="text-[10px] text-muted-foreground">
                        {format(new Date(l.createdAt), "d MMM yyyy")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">
                        {l.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {l.success ? (
                        <span className="inline-flex items-center gap-1 text-emerald-500 text-xs">
                          <CheckCircle2 className="h-3 w-3" />
                          OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-500 text-xs">
                          <XCircle className="h-3 w-3" />
                          FAIL
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-xs font-mono">
                      {l.statusCode ?? "-"}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {l.durationMs != null ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          {l.durationMs}ms
                        </span>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(l)}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              <span className="font-mono">{selected?.action}</span>
              <span className="ml-3 text-xs text-muted-foreground font-normal">
                #{selected?.id} —{" "}
                {selected && format(new Date(selected.createdAt), "d MMM yyyy, HH:mm:ss")}
              </span>
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1">REQUEST</div>
                <pre className="text-xs p-3 rounded-md bg-muted font-mono whitespace-pre-wrap break-all">
                  {selected.request}
                </pre>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1">RESPONSE</div>
                <pre className="text-xs p-3 rounded-md bg-muted font-mono whitespace-pre-wrap break-all">
                  {selected.response}
                </pre>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <Badge variant="outline">HTTP {selected.statusCode ?? "?"}</Badge>
                <Badge variant="outline">{selected.durationMs ?? "?"}ms</Badge>
                <Badge
                  variant="outline"
                  className={
                    selected.success
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                      : "bg-rose-500/10 text-rose-500 border-rose-500/30"
                  }
                >
                  {selected.success ? "Success" : "Failed"}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
